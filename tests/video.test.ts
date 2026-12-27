import test from "node:test";
import assert from "node:assert/strict";
import { videoEmbed } from "../src/lib/video";

test("turns video links into player links", () => {
  assert.equal(videoEmbed("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3"), "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
  assert.equal(videoEmbed("https://youtu.be/dQw4w9WgXcQ"), "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
  assert.equal(videoEmbed("https://vimeo.com/76979871"), "https://player.vimeo.com/video/76979871");
});

test("leaves other links alone", () => {
  assert.equal(videoEmbed("https://example.com/file.pdf"), null);
  assert.equal(videoEmbed("https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ"), null);
  assert.equal(videoEmbed("not a link"), null);
});
