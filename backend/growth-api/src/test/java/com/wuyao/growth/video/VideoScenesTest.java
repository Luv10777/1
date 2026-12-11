package com.wuyao.growth.video;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class VideoScenesTest {
    private static VideoDtos.Create request(String prompt, String sceneKey, Long planId) {
        return new VideoDtos.Create("video-key-1", prompt, List.of(), null, "SEEDANCE_2_5", "9:16", 10, "720p",
                null, null, null, null, sceneKey, planId);
    }

    @Test void viewsStartWithFreeCreationAndNeverExposeTheGuide() {
        var views = VideoScenes.views();
        assertThat(views.getFirst().key()).isEqualTo(VideoScenes.FREE);
        assertThat(views).extracting(VideoScenes.View::key)
                .containsExactly("free", "ecommerce", "local_life", "event", "brand", "drama");
        assertThat(VideoScenes.View.class.getRecordComponents()).extracting(c -> c.getName()).doesNotContain("guide");
    }

    @Test void userPromptStaysFirstAndUntouchedWithTheSceneAppendedAsAYieldingReference() {
        String prompt = VideoScenes.providerPrompt(request("先拍锅底沸腾，最后老板说话", "local_life", null));
        assertThat(prompt).startsWith("先拍锅底沸腾，最后老板说话\n\n【创作场景：本地生活探店】")
                .contains("只用来补充上面没写到的部分", "一律以上面的描述为准", "门头");
    }

    @Test void blankPromptGetsTheSceneOnItsOwn() {
        assertThat(VideoScenes.providerPrompt(request("", "ecommerce", null))).startsWith("【创作场景：电商带货】请按参考素材来拍");
    }

    @Test void freeUnknownOrAdoptedPlanPromptsAreSentAsIs() {
        assertThat(VideoScenes.providerPrompt(request("原文", null, null))).isEqualTo("原文");
        assertThat(VideoScenes.providerPrompt(request("原文", "free", null))).isEqualTo("原文");
        assertThat(VideoScenes.providerPrompt(request("原文", "no_such_scene", null))).isEqualTo("原文");
        assertThat(VideoScenes.providerPrompt(request("方案提示词", "drama", 42L))).isEqualTo("方案提示词");
    }

    private static VideoDtos.Create textFree(String prompt, String sceneKey, Long planId) {
        return new VideoDtos.Create("video-key-1", prompt, List.of(), null, "SEEDANCE_2_5", "9:16", 10, "720p",
                null, null, null, null, sceneKey, planId, false);
    }

    @Test void textFreePromptLeadsWithTheCleanFrameRuleAndDropsCaptionSegments() {
        String prompt = VideoScenes.providerPrompt(textFree("0–3秒：画面：顾客推门进店；台词：老板：欢迎；字幕：开业大吉；声音：门铃", null, 42L));
        assertThat(prompt).startsWith(VideoScenes.TEXT_FREE_RULE + "\n")
                .contains("画面：顾客推门进店", "台词：老板：欢迎", "声音：门铃")
                .doesNotContain("字幕：", "开业大吉");
    }

    @Test void textFreeSceneGuidesNeverAskForCaptions() {
        for (String key : List.of("ecommerce", "local_life", "event", "brand", "drama")) {
            String guide = VideoScenes.providerPrompt(textFree("拍一条", key, null)).substring(VideoScenes.TEXT_FREE_RULE.length());
            assertThat(guide).as(key).doesNotContain("字幕");
            assertThat(VideoScenes.planBrief(key, true)).get().asString().as(key).doesNotContain("字幕");
        }
        assertThat(VideoScenes.providerPrompt(request("拍一条", "event", null))).contains("台词、字幕和画面");
    }

    @Test void screenTextOnlyRecordsTheOffChoiceSoOlderRequestsHashTheSame() throws Exception {
        var json = new com.fasterxml.jackson.databind.ObjectMapper();
        var on = new VideoDtos.Create("video-key-1", "原文", List.of(), null, "SEEDANCE_2_5", "9:16", 10, "720p",
                null, null, null, null, null, null, true);
        assertThat(json.writeValueAsString(on)).isEqualTo(json.writeValueAsString(request("原文", null, null))).doesNotContain("screenText");
        assertThat(json.writeValueAsString(textFree("原文", null, null))).contains("\"screenText\":false");
        assertThat(VideoScenes.providerPrompt(on)).isEqualTo("原文");
    }

    @Test void normalizeKeepsOnlyGuidedScenes() {
        assertThat(VideoScenes.normalize("brand")).isEqualTo("brand");
        assertThat(VideoScenes.normalize("free")).isNull();
        assertThat(VideoScenes.normalize("nope")).isNull();
        assertThat(VideoScenes.normalize(null)).isNull();
    }
}
