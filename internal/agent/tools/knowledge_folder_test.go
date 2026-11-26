package tools

import (
	"testing"

	"github.com/Tencent/WeKnora/internal/types"
)

func folderTreeForTest(paths ...string) *types.KnowledgeFolderTree {
	counts := make([]*types.KnowledgeFolderCount, 0, len(paths))
	for _, path := range paths {
		counts = append(counts, &types.KnowledgeFolderCount{FolderPath: path, Count: 1})
	}
	return types.BuildKnowledgeFolderTree(counts)
}

func TestResolveKnowledgeFolderMatchesNameAndLooseTerm(t *testing.T) {
	tree := folderTreeForTest(
		"2. 常规临床试验方案/肿瘤方案/乳腺癌",
		"2. 常规临床试验方案/肿瘤方案/肺癌",
		"3. 募小助方案摘要",
	)
	cases := map[string]string{
		"乳腺癌":   "2. 常规临床试验方案/肿瘤方案/乳腺癌",
		"募小助摘要": "3. 募小助方案摘要",
		"常规方案":  "2. 常规临床试验方案",
		"不存在":   "不存在",
	}
	for input, want := range cases {
		got, _ := resolveKnowledgeFolder(tree, input)
		if got != want {
			t.Errorf("resolveKnowledgeFolder(%q) = %q, want %q", input, got, want)
		}
	}
}

func TestResolveKnowledgeFolderPrefersShallowestOnTie(t *testing.T) {
	tree := folderTreeForTest(
		"2. 常规临床试验方案/肿瘤方案",
		"2. 常规临床试验方案/肿瘤方案/乳腺癌",
	)
	got, _ := resolveKnowledgeFolder(tree, "肿瘤")
	if got != "2. 常规临床试验方案/肿瘤方案" {
		t.Fatalf("resolveKnowledgeFolder(肿瘤) = %q", got)
	}
}
