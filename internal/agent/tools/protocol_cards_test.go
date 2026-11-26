package tools

import (
	"context"
	"encoding/json"
	"strings"
	"testing"
	"time"

	"github.com/Tencent/WeKnora/internal/types"
)

func protocolCardDoc(id, title string, meta string) *types.Knowledge {
	return &types.Knowledge{
		ID: id, KnowledgeBaseID: "kb-1", Title: title, Type: "file",
		FileName: title, FileType: "pdf", ParseStatus: "completed",
		FolderPath:     "2. 常规临床试验方案/肿瘤方案/乳腺癌",
		CustomMetadata: types.JSON(meta),
		UpdatedAt:      time.Date(2026, 1, 2, 0, 0, 0, 0, time.UTC),
	}
}

func newProtocolCardsFixture() (*ProtocolCardsTool, *readDocKnowledgeService) {
	docs := []*types.Knowledge{
		protocolCardDoc("d1", "AMX V3", `{
			"card_drug":"AMX3009","card_target":"HER2","card_indication":"乳腺癌",
			"card_phase":"III期","card_phase_num":3,"card_sample_size":240,"card_centers":12,
			"card_primary_endpoint":"PFS","card_version":"V3.0","card_version_date":"2025-01-01",
			"card_doc_type":"完整方案","card_status":"ok","card_confidence":0.9,
			"card_prompt_version":1,"card_source_hash":"h1"
		}`),
		protocolCardDoc("d2", "AMX V2", `{
			"card_drug":"AMX3009","card_target":"HER2","card_indication":"乳腺癌",
			"card_phase":"III期","card_phase_num":3,"card_sample_size":200,"card_centers":10,
			"card_primary_endpoint":"ORR","card_version":"V2.0","card_version_date":"2024-01-01",
			"card_doc_type":"完整方案","card_status":"ok","card_confidence":0.8,
			"card_prompt_version":1,"card_source_hash":"h2"
		}`),
		protocolCardDoc("d3", "H009 II", `{
			"card_drug":"H009","card_target":"HER2","card_indication":"肺癌",
			"card_phase":"II期","card_phase_num":2,"card_sample_size":120,"card_centers":5,
			"card_primary_endpoint":"ORR","card_version":"V1.0","card_version_date":"2023-01-01",
			"card_doc_type":"方案摘要","card_status":"ok","card_confidence":0.7,
			"card_prompt_version":1,"card_source_hash":"h3"
		}`),
		protocolCardDoc("d4", "No Card", `{}`),
	}
	svc := &readDocKnowledgeService{
		docs:  map[string]*types.Knowledge{"d1": docs[0], "d2": docs[1], "d3": docs[2], "d4": docs[3]},
		pages: map[string]*types.PageResult{"kb-1": {Data: docs}},
	}
	tool := NewProtocolCardsTool(svc, types.SearchTargets{{
		Type: types.SearchTargetTypeKnowledgeBase, KnowledgeBaseID: "kb-1", TenantID: 7,
	}})
	return tool, svc
}

func TestProtocolCardsFiltersAndReportsMissing(t *testing.T) {
	tool, _ := newProtocolCardsFixture()
	res, err := tool.Execute(context.Background(), json.RawMessage(
		`{"knowledge_base_id":"kb-1","indication":"乳腺癌","sample_size_min":220}`))
	if err != nil || !res.Success {
		t.Fatalf("res=%+v err=%v", res, err)
	}
	cards, _ := res.Data["cards"].([]protocolCard)
	if len(cards) != 1 || cards[0].KnowledgeID != "d1" {
		t.Fatalf("cards = %+v", cards)
	}
	if res.Data["without_card"] != 1 || res.Data["documents"] != int64(4) {
		t.Fatalf("counts = %+v", res.Data)
	}
	if !strings.Contains(res.Output, `knowledge_id="d1"`) ||
		!strings.Contains(res.Output, `sample_size="240"`) ||
		!strings.Contains(res.Output, "1 document(s) in scope have no card") {
		t.Fatalf("output = %s", res.Output)
	}
}

func TestProtocolCardsPhaseNormalization(t *testing.T) {
	tool, _ := newProtocolCardsFixture()
	for _, phase := range []string{"3", "III", "III期", "Phase III"} {
		res, err := tool.Execute(context.Background(), json.RawMessage(
			`{"knowledge_base_id":"kb-1","phase":"`+phase+`"}`))
		if err != nil || !res.Success {
			t.Fatalf("phase %q: res=%+v err=%v", phase, res, err)
		}
		cards, _ := res.Data["cards"].([]protocolCard)
		if len(cards) != 2 {
			t.Fatalf("phase %q returned %d cards", phase, len(cards))
		}
	}
}

func TestProtocolCardsSortAndLatestOnly(t *testing.T) {
	tool, _ := newProtocolCardsFixture()
	res, err := tool.Execute(context.Background(), json.RawMessage(
		`{"knowledge_base_id":"kb-1","sort":"sample_size_desc"}`))
	if err != nil || !res.Success {
		t.Fatalf("res=%+v err=%v", res, err)
	}
	cards, _ := res.Data["cards"].([]protocolCard)
	if len(cards) != 3 || cards[0].KnowledgeID != "d1" || cards[2].KnowledgeID != "d3" {
		t.Fatalf("sort order = %+v", cards)
	}

	res, err = tool.Execute(context.Background(), json.RawMessage(
		`{"knowledge_base_id":"kb-1","latest_only":true,"indication":"乳腺癌"}`))
	if err != nil || !res.Success {
		t.Fatalf("latest: res=%+v err=%v", res, err)
	}
	cards, _ = res.Data["cards"].([]protocolCard)
	if len(cards) != 1 || cards[0].KnowledgeID != "d1" {
		t.Fatalf("latest_only = %+v", cards)
	}
}

func TestProtocolCardsRespectsPinnedScope(t *testing.T) {
	tool, _ := newProtocolCardsFixture()
	tool.searchTargets = types.SearchTargets{{
		Type: types.SearchTargetTypeKnowledge, KnowledgeBaseID: "kb-1", TenantID: 7,
		KnowledgeIDs: []string{"d3"},
	}}
	res, err := tool.Execute(context.Background(), json.RawMessage(`{"knowledge_base_id":"kb-1"}`))
	if err != nil || !res.Success {
		t.Fatalf("res=%+v err=%v", res, err)
	}
	cards, _ := res.Data["cards"].([]protocolCard)
	if len(cards) != 1 || cards[0].KnowledgeID != "d3" || res.Data["documents"] != int64(1) {
		t.Fatalf("pinned scope = %+v data=%+v", cards, res.Data)
	}
}

func TestProtocolCardsNoMatchIsEmptyNotAnError(t *testing.T) {
	tool, _ := newProtocolCardsFixture()
	res, err := tool.Execute(context.Background(), json.RawMessage(
		`{"knowledge_base_id":"kb-1","indication":"胃癌"}`))
	if err != nil || !res.Success {
		t.Fatalf("res=%+v err=%v", res, err)
	}
	if !strings.Contains(res.Output, "No protocol cards match") ||
		!strings.Contains(res.Output, "Use list_documents or search_knowledge") {
		t.Fatalf("output = %s", res.Output)
	}
}

func TestParseProtocolCardSkipsUnstampedOrFailed(t *testing.T) {
	for meta, want := range map[string]bool{
		`{"card_drug":"X"}`: false,
		`{"card_drug":"X","card_prompt_version":1,"card_status":"failed"}`: false,
		`{"card_drug":"X","card_prompt_version":1,"card_status":"ok"}`:     true,
	} {
		_, ok := parseProtocolCard(protocolCardDoc("d", "t", meta))
		if ok != want {
			t.Errorf("meta %s => %v, want %v", meta, ok, want)
		}
	}
}

func TestProtocolCardsReportsMatchedBeforeLimit(t *testing.T) {
	tool, _ := newProtocolCardsFixture()
	res, err := tool.Execute(context.Background(), json.RawMessage(
		`{"knowledge_base_id":"kb-1","limit":1}`))
	if err != nil || !res.Success {
		t.Fatalf("res=%+v err=%v", res, err)
	}
	if res.Data["matched"] != 3 || res.Data["shown"] != 1 || res.Data["total"] != 3 {
		t.Fatalf("counts = %+v", res.Data)
	}
	if !strings.Contains(res.Output, `matched="3" shown="1"`) {
		t.Fatalf("output = %s", res.Output)
	}
}
