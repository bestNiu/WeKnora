package tools

import (
	"context"
	"encoding/json"
	"fmt"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/Tencent/WeKnora/internal/types"
	"github.com/Tencent/WeKnora/internal/types/interfaces"
)

const (
	protocolCardsDefaultLimit = 20
	protocolCardsMaxLimit     = 100
	protocolCardsMaxPages     = 10
)

var protocolCardsTool = BaseTool{
	name: ToolProtocolCards,
	description: "Query the structured protocol cards extracted from document metadata. " +
		"Use it for cross-document filtering, counting and sorting by drug, target, indication, " +
		"phase, sample size, centers, document type or version. Each card carries the doc:// handle " +
		"that read_document accepts. The result reports matched (all cards matching the filters) " +
		"and shown (the subset returned because of limit); use matched for counts. Cards exist " +
		"only for extracted documents: without_card counts documents in scope with no usable card, " +
		"and those must be checked with list_documents or search_knowledge. For the document's " +
		"actual text or a field the card does not have, use read_document.",
	schema: json.RawMessage(`{
  "type": "object",
  "properties": {
    "knowledge_base_id": {
      "type": "string",
      "description": "kb://N knowledge-base handle from the runtime context",
      "minLength": 1
    },
    "indication": {
      "type": "string",
      "description": "Indication / disease substring, e.g. 乳腺癌, 实体瘤, NSCLC"
    },
    "drug": {
      "type": "string",
      "description": "Drug name or code substring, e.g. AMX3009, H009"
    },
    "target": {
      "type": "string",
      "description": "Target substring, e.g. HER2, PD-1, CLDN18.2"
    },
    "phase": {
      "type": "string",
      "description": "Phase, e.g. III期, 3, Phase III; normalized before matching"
    },
    "doc_type": {
      "type": "string",
      "description": "Document type: 完整方案, 方案摘要, 临床计划, 样本操作手册, 统计文档, 其它"
    },
    "version": {
      "type": "string",
      "description": "Version substring, e.g. V3.0"
    },
    "folder": {
      "type": "string",
      "description": "Optional folder path from list_documents' folder tree, or a folder name"
    },
    "sample_size_min": {
      "type": "integer",
      "description": "Minimum planned sample size (cards without a number are excluded)"
    },
    "sample_size_max": {
      "type": "integer",
      "description": "Maximum planned sample size (cards without a number are excluded)"
    },
    "centers_min": {
      "type": "integer",
      "description": "Minimum number of centers (cards without a number are excluded)"
    },
    "latest_only": {
      "type": "boolean",
      "description": "Keep only the latest version per drug+indication"
    },
    "sort": {
      "type": "string",
      "enum": ["version_date_desc", "sample_size_desc", "updated_at_desc"],
      "description": "Sort order (default version_date_desc)"
    },
    "limit": {
      "type": "integer",
      "description": "Maximum cards to return (default 20, max 100)",
      "minimum": 1,
      "maximum": 100
    }
  },
  "required": ["knowledge_base_id"]
}`),
}

// ProtocolCardsInput is the card query surface. Optional fields are filters.
type ProtocolCardsInput struct {
	KnowledgeBaseID string `json:"knowledge_base_id"`
	Indication      string `json:"indication,omitempty"`
	Drug            string `json:"drug,omitempty"`
	Target          string `json:"target,omitempty"`
	Phase           string `json:"phase,omitempty"`
	DocType         string `json:"doc_type,omitempty"`
	Version         string `json:"version,omitempty"`
	Folder          string `json:"folder,omitempty"`
	SampleSizeMin   *int   `json:"sample_size_min,omitempty"`
	SampleSizeMax   *int   `json:"sample_size_max,omitempty"`
	CentersMin      *int   `json:"centers_min,omitempty"`
	LatestOnly      bool   `json:"latest_only,omitempty"`
	Sort            string `json:"sort,omitempty"`
	Limit           int    `json:"limit,omitempty"`
}

// protocolCard is the in-memory projection of one document's card fields.
// Missing fields stay zero so a filter can tell "absent" from "set".
type protocolCard struct {
	KnowledgeID     string    `json:"knowledge_id"`
	Title           string    `json:"title"`
	FolderPath      string    `json:"folder,omitempty"`
	Drug            string    `json:"drug,omitempty"`
	Target          string    `json:"target,omitempty"`
	Indication      string    `json:"indication,omitempty"`
	Phase           string    `json:"phase,omitempty"`
	PhaseNum        float64   `json:"phase_num,omitempty"`
	Design          string    `json:"design,omitempty"`
	SampleSize      float64   `json:"sample_size,omitempty"`
	SampleSizeText  string    `json:"sample_size_text,omitempty"`
	Centers         float64   `json:"centers,omitempty"`
	PrimaryEndpoint string    `json:"primary_endpoint,omitempty"`
	Version         string    `json:"version,omitempty"`
	VersionDate     string    `json:"version_date,omitempty"`
	DocType         string    `json:"doc_type,omitempty"`
	Status          string    `json:"status,omitempty"`
	Confidence      float64   `json:"confidence,omitempty"`
	PromptVersion   float64   `json:"-"`
	SourceHash      string    `json:"-"`
	UpdatedAt       time.Time `json:"-"`
}

// ProtocolCardsTool filters structured cards in memory. The corpus is small
// (thousands of documents, not millions), so this avoids dialect-specific
// JSONB SQL, keeps the model out of SQL entirely, and makes every filter a
// unit-testable Go predicate.
type ProtocolCardsTool struct {
	BaseTool
	knowledgeService interfaces.KnowledgeService
	searchTargets    types.SearchTargets
}

// NewProtocolCardsTool creates a new protocol_cards tool.
func NewProtocolCardsTool(
	knowledgeService interfaces.KnowledgeService, searchTargets types.SearchTargets,
) *ProtocolCardsTool {
	return &ProtocolCardsTool{
		BaseTool:         protocolCardsTool,
		knowledgeService: knowledgeService,
		searchTargets:    searchTargets,
	}
}

// Execute loads the cards in scope, filters them and renders the compact list.
func (t *ProtocolCardsTool) Execute(ctx context.Context, args json.RawMessage) (*types.ToolResult, error) {
	var input ProtocolCardsInput
	if err := json.Unmarshal(args, &input); err != nil {
		return &types.ToolResult{Success: false, Error: fmt.Sprintf("Failed to parse args: %v", err)}, err
	}
	kbID := strings.TrimSpace(input.KnowledgeBaseID)
	if kbID == "" {
		return &types.ToolResult{Success: false, Error: "knowledge_base_id is required"},
			fmt.Errorf("missing knowledge_base_id")
	}
	if err := validateKnowledgeBaseIDsInSearchTargets(t.searchTargets, []string{kbID}); err != nil {
		return &types.ToolResult{Success: false, Error: err.Error()}, err
	}
	if t.knowledgeService == nil {
		return &types.ToolResult{Success: false, Error: "knowledge service is unavailable"},
			fmt.Errorf("service unavailable")
	}

	folder := types.NormalizeKnowledgeFolderPath(input.Folder)
	rows, total, err := listAllScopedKnowledge(ctx, t.knowledgeService, t.searchTargets, kbID, folder)
	if err != nil {
		return &types.ToolResult{Success: false, Error: fmt.Sprintf("failed to list documents: %v", err)}, err
	}

	cards := make([]protocolCard, 0, len(rows))
	withoutCard := 0
	for _, k := range rows {
		if k == nil {
			continue
		}
		card, ok := parseProtocolCard(k)
		if !ok {
			withoutCard++
			continue
		}
		cards = append(cards, card)
	}
	cards = filterProtocolCards(cards, input)
	if input.LatestOnly {
		cards = latestProtocolCards(cards)
	}
	sortProtocolCards(cards, input.Sort)
	matched := len(cards)
	limit := protocolCardsLimit(input.Limit)
	if len(cards) > limit {
		cards = cards[:limit]
	}

	return &types.ToolResult{
		Success: true,
		Output:  renderProtocolCards(cards, matched, len(rows), withoutCard, input),
		Data: map[string]interface{}{
			"display_type": "protocol_cards",
			"cards":        cards,
			"matched":      matched,
			"shown":        len(cards),
			"total":        matched,
			"documents":    total,
			"without_card": withoutCard,
			"limit":        limit,
			"filters":      protocolCardFilters(input),
		},
	}, nil
}

// parseProtocolCard decodes the card_* keys from custom_metadata. A document
// is treated as "no card" until the extractor has stamped a prompt version:
// that keeps partially written rows out of the answer.
func parseProtocolCard(k *types.Knowledge) (protocolCard, bool) {
	if len(k.CustomMetadata) == 0 {
		return protocolCard{}, false
	}
	var meta map[string]interface{}
	if err := json.Unmarshal(k.CustomMetadata, &meta); err != nil || len(meta) == 0 {
		return protocolCard{}, false
	}
	card := protocolCard{
		KnowledgeID:     k.ID,
		Title:           k.Title,
		FolderPath:      k.FolderPath,
		Drug:            metaString(meta, "card_drug"),
		Target:          metaString(meta, "card_target"),
		Indication:      metaString(meta, "card_indication"),
		Phase:           metaString(meta, "card_phase"),
		PhaseNum:        metaNumber(meta, "card_phase_num"),
		Design:          metaString(meta, "card_design"),
		SampleSize:      metaNumber(meta, "card_sample_size"),
		SampleSizeText:  metaString(meta, "card_sample_size_text"),
		Centers:         metaNumber(meta, "card_centers"),
		PrimaryEndpoint: metaString(meta, "card_primary_endpoint"),
		Version:         metaString(meta, "card_version"),
		VersionDate:     metaString(meta, "card_version_date"),
		DocType:         metaString(meta, "card_doc_type"),
		Status:          metaString(meta, "card_status"),
		Confidence:      metaNumber(meta, "card_confidence"),
		PromptVersion:   metaNumber(meta, "card_prompt_version"),
		SourceHash:      metaString(meta, "card_source_hash"),
		UpdatedAt:       k.UpdatedAt,
	}
	if card.PromptVersion == 0 || strings.EqualFold(card.Status, "failed") {
		return protocolCard{}, false
	}
	return card, true
}

func metaString(meta map[string]interface{}, key string) string {
	value, ok := meta[key]
	if !ok || value == nil {
		return ""
	}
	if s, ok := value.(string); ok {
		return strings.TrimSpace(s)
	}
	return strings.TrimSpace(fmt.Sprint(value))
}

func metaNumber(meta map[string]interface{}, key string) float64 {
	value, ok := meta[key]
	if !ok || value == nil {
		return 0
	}
	switch v := value.(type) {
	case float64:
		return v
	case int:
		return float64(v)
	case string:
		parsed, err := strconv.ParseFloat(strings.TrimSpace(v), 64)
		if err == nil {
			return parsed
		}
	}
	return 0
}

// filterProtocolCards applies the optional filters. Text filters are
// case-insensitive substring matches; numeric filters drop cards whose field
// is unknown rather than silently treating them as zero.
func filterProtocolCards(cards []protocolCard, input ProtocolCardsInput) []protocolCard {
	phase := normalizePhase(input.Phase)
	out := make([]protocolCard, 0, len(cards))
	for _, card := range cards {
		if !containsFold(card.Indication, input.Indication) ||
			!containsFold(card.Drug, input.Drug) ||
			!containsFold(card.Target, input.Target) ||
			!containsFold(card.Version, input.Version) ||
			!containsFold(card.DocType, input.DocType) {
			continue
		}
		if phase != "" && !phaseMatches(card, phase) {
			continue
		}
		if input.SampleSizeMin != nil && card.SampleSize < float64(*input.SampleSizeMin) {
			continue
		}
		if input.SampleSizeMax != nil && card.SampleSize <= 0 {
			continue
		}
		if input.SampleSizeMax != nil && card.SampleSize > float64(*input.SampleSizeMax) {
			continue
		}
		if input.CentersMin != nil && (card.Centers <= 0 || card.Centers < float64(*input.CentersMin)) {
			continue
		}
		out = append(out, card)
	}
	return out
}

func containsFold(haystack, needle string) bool {
	needle = strings.TrimSpace(needle)
	if needle == "" {
		return true
	}
	return strings.Contains(strings.ToLower(haystack), strings.ToLower(needle))
}

// normalizePhase turns "3", "III", "III期", "Phase III" and "3期" into "iii".
func normalizePhase(raw string) string {
	value := strings.ToLower(strings.TrimSpace(raw))
	if value == "" {
		return ""
	}
	value = strings.NewReplacer("phase", "", "期", "", " ", "", "-", "").Replace(value)
	switch value {
	case "1", "i", "ia", "ib":
		return "i"
	case "2", "ii", "iia", "iib":
		return "ii"
	case "3", "iii", "iiia", "iiib":
		return "iii"
	case "4", "iv":
		return "iv"
	}
	return value
}

func phaseMatches(card protocolCard, phase string) bool {
	if normalizePhase(card.Phase) == phase {
		return true
	}
	switch phase {
	case "i":
		return card.PhaseNum == 1
	case "ii":
		return card.PhaseNum == 2
	case "iii":
		return card.PhaseNum == 3
	case "iv":
		return card.PhaseNum == 4
	}
	return false
}

// latestProtocolCards keeps the latest version per drug+indication. Cards
// without a drug or indication are never grouped, so they cannot disappear.
func latestProtocolCards(cards []protocolCard) []protocolCard {
	type groupState struct {
		index int
	}
	seen := make(map[string]groupState, len(cards))
	out := make([]protocolCard, 0, len(cards))
	for _, card := range cards {
		drug := strings.ToLower(strings.TrimSpace(card.Drug))
		indication := strings.ToLower(strings.TrimSpace(card.Indication))
		if drug == "" || indication == "" {
			out = append(out, card)
			continue
		}
		key := drug + "|" + indication
		prev, ok := seen[key]
		if !ok {
			seen[key] = groupState{index: len(out)}
			out = append(out, card)
			continue
		}
		if newerProtocolCard(card, out[prev.index]) {
			out[prev.index] = card
		}
	}
	return out
}

func newerProtocolCard(left, right protocolCard) bool {
	if left.VersionDate != right.VersionDate {
		return left.VersionDate > right.VersionDate
	}
	if left.Version != right.Version {
		return left.Version > right.Version
	}
	return left.UpdatedAt.After(right.UpdatedAt)
}

func sortProtocolCards(cards []protocolCard, order string) {
	switch order {
	case "sample_size_desc":
		sort.SliceStable(cards, func(i, j int) bool {
			if cards[i].SampleSize == cards[j].SampleSize {
				return cards[i].Title < cards[j].Title
			}
			return cards[i].SampleSize > cards[j].SampleSize
		})
	case "updated_at_desc":
		sort.SliceStable(cards, func(i, j int) bool {
			return cards[i].UpdatedAt.After(cards[j].UpdatedAt)
		})
	default: // version_date_desc
		sort.SliceStable(cards, func(i, j int) bool {
			if cards[i].VersionDate == cards[j].VersionDate {
				if cards[i].Version == cards[j].Version {
					return cards[i].Title < cards[j].Title
				}
				return cards[i].Version > cards[j].Version
			}
			return cards[i].VersionDate > cards[j].VersionDate
		})
	}
}

func protocolCardsLimit(limit int) int {
	if limit <= 0 {
		return protocolCardsDefaultLimit
	}
	if limit > protocolCardsMaxLimit {
		return protocolCardsMaxLimit
	}
	return limit
}

func protocolCardFilters(input ProtocolCardsInput) string {
	parts := make([]string, 0, 8)
	add := func(key, value string) {
		if strings.TrimSpace(value) != "" {
			parts = append(parts, key+"="+strings.TrimSpace(value))
		}
	}
	add("indication", input.Indication)
	add("drug", input.Drug)
	add("target", input.Target)
	add("phase", input.Phase)
	add("doc_type", input.DocType)
	add("version", input.Version)
	add("folder", input.Folder)
	if input.SampleSizeMin != nil {
		parts = append(parts, fmt.Sprintf("sample_size>=%d", *input.SampleSizeMin))
	}
	if input.SampleSizeMax != nil {
		parts = append(parts, fmt.Sprintf("sample_size<=%d", *input.SampleSizeMax))
	}
	if input.CentersMin != nil {
		parts = append(parts, fmt.Sprintf("centers>=%d", *input.CentersMin))
	}
	if input.LatestOnly {
		parts = append(parts, "latest_only")
	}
	return strings.Join(parts, "; ")
}

func renderProtocolCards(
	cards []protocolCard, matched, documents, withoutCard int, input ProtocolCardsInput,
) string {
	var b strings.Builder
	fmt.Fprintf(&b, "<protocol_cards matched=\"%d\" shown=\"%d\" documents=\"%d\" without_card=\"%d\"",
		matched, len(cards), documents, withoutCard)
	if filters := protocolCardFilters(input); filters != "" {
		fmt.Fprintf(&b, " filters=\"%s\"", xmlEscape(filters))
	}
	b.WriteString(">\n")
	for _, card := range cards {
		fmt.Fprintf(&b, "<card knowledge_id=\"%s\" title=\"%s\"", xmlEscape(card.KnowledgeID), xmlEscape(card.Title))
		writeCardAttr(&b, "drug", card.Drug)
		writeCardAttr(&b, "target", card.Target)
		writeCardAttr(&b, "indication", card.Indication)
		writeCardAttr(&b, "phase", card.Phase)
		writeCardAttr(&b, "design", card.Design)
		if card.SampleSize > 0 {
			fmt.Fprintf(&b, " sample_size=\"%s\"", formatCardNumber(card.SampleSize))
		}
		writeCardAttr(&b, "sample_size_text", card.SampleSizeText)
		if card.Centers > 0 {
			fmt.Fprintf(&b, " centers=\"%s\"", formatCardNumber(card.Centers))
		}
		writeCardAttr(&b, "primary_endpoint", card.PrimaryEndpoint)
		writeCardAttr(&b, "version", card.Version)
		writeCardAttr(&b, "version_date", card.VersionDate)
		writeCardAttr(&b, "doc_type", card.DocType)
		writeCardAttr(&b, "status", card.Status)
		if card.Confidence > 0 {
			fmt.Fprintf(&b, " confidence=\"%s\"", formatCardNumber(card.Confidence))
		}
		writeCardAttr(&b, "folder", card.FolderPath)
		fmt.Fprintf(&b, " link=\"weknora://doc/%s\" />\n", xmlEscape(card.KnowledgeID))
	}
	b.WriteString("</protocol_cards>")
	if len(cards) == 0 {
		msg := "No protocol cards match"
		if filters := protocolCardFilters(input); filters != "" {
			msg += " (" + filters + ")"
		}
		msg += fmt.Sprintf(". %d document(s) are in scope and %d have cards.", documents, documents-withoutCard)
		if withoutCard > 0 {
			msg += " Use list_documents or search_knowledge for documents without a card."
		}
		return msg
	}
	if withoutCard > 0 {
		b.WriteString(fmt.Sprintf("\nNote: %d document(s) in scope have no card yet; check them with "+
			"list_documents or search_knowledge.", withoutCard))
	}
	return b.String()
}

func writeCardAttr(b *strings.Builder, key, value string) {
	if strings.TrimSpace(value) == "" {
		return
	}
	fmt.Fprintf(b, " %s=\"%s\"", key, xmlEscape(value))
}

func formatCardNumber(value float64) string {
	if value == float64(int64(value)) {
		return strconv.FormatInt(int64(value), 10)
	}
	return strconv.FormatFloat(value, 'f', -1, 64)
}
