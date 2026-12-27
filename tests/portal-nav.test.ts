import test from "node:test";
import assert from "node:assert/strict";
import { currentItem, navFor } from "../src/components/portal/nav";

const label = (role: string, path: string) => currentItem(navFor(role), path)?.label;

test("marks the closest menu item for a page", () => {
  assert.equal(label("participant", "/applicant/application/3"), "My application");
  assert.equal(label("participant", "/elearning/course/abc/module/1"), "My courses");
  assert.equal(label("admin", "/admin/training/registrations"), "Registrations");
  assert.equal(label("admin", "/admin/training/some-id"), "Courses");
  assert.equal(label("participant", "/nowhere"), undefined);
});

test("shows staff only their own areas", () => {
  const hrefs = (role: string) => navFor(role).flatMap((g) => g.items.map((i) => i.href));
  assert.ok(!hrefs("training_coordinator").includes("/admin/payments"));
  assert.ok(!hrefs("participant").some((h) => h.startsWith("/admin")));
  assert.ok(hrefs("super_admin").includes("/admin/applications"));
});
