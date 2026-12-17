import { isUserAuthChange, sortPermissions, UserInfo } from "./usersSlice";

const alice: UserInfo = {
  username: "alice",
  projects: { gdc_ids: { "TCGA-BRCA": ["read"] }, phs_ids: {} },
};
const loggedOut = null;

describe("isUserAuthChange", () => {
  test("is false for the first /auth/user answer", () => {
    expect(isUserAuthChange(undefined, alice)).toBe(false);
  });

  test("is false when the same user comes back", () => {
    const aliceAgain: UserInfo = {
      username: "alice",
      projects: { gdc_ids: { "TCGA-BRCA": ["read"] }, phs_ids: {} },
    };
    expect(isUserAuthChange(alice, aliceAgain)).toBe(false);
  });

  test("is true when a user logs in", () => {
    expect(isUserAuthChange(loggedOut, alice)).toBe(true);
  });

  test("is true when the user logs out", () => {
    expect(isUserAuthChange(alice, loggedOut)).toBe(true);
  });

  test("is true when the user's project access changes", () => {
    const aliceWithMoreAccess: UserInfo = {
      username: "alice",
      projects: {
        gdc_ids: { "TCGA-BRCA": ["read"], "TCGA-LUAD": ["read"] },
        phs_ids: {},
      },
    };
    expect(isUserAuthChange(alice, aliceWithMoreAccess)).toBe(true);
  });

  test("is false when /auth/user lists the same permissions in a different order", () => {
    const answerWith = (permissions: string[]) =>
      sortPermissions({
        status: 200,
        data: {
          username: "alice",
          projects: { gdc_ids: { "GDC-INTERNAL": permissions }, phs_ids: {} },
        },
      }).data;

    expect(
      isUserAuthChange(
        answerWith(["create", "release", "_member_", "read"]),
        answerWith(["release", "_member_", "read", "create"]),
      ),
    ).toBe(false);
  });
});
