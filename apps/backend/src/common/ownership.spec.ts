import { describe, expect, it } from "@jest/globals";

import { requireOwnedResource } from "./ownership.js";

type OwnedResource = {
  id: string;
  ownerId: string;
};

class ResourceNotFoundError extends Error {}

const createNotFoundError = (): Error =>
  new ResourceNotFoundError("Resource not found");

describe("requireOwnedResource", () => {
  it("returns a resource owned by the user", () => {
    const resource: OwnedResource = { id: "resource-1", ownerId: "user-1" };

    expect(
      requireOwnedResource(
        resource,
        (value) => value.ownerId,
        "user-1",
        createNotFoundError,
      ),
    ).toBe(resource);
  });

  it("rejects a resource owned by another user as not found", () => {
    const resource: OwnedResource = { id: "resource-1", ownerId: "user-2" };

    expect(() =>
      requireOwnedResource(
        resource,
        (value) => value.ownerId,
        "user-1",
        createNotFoundError,
      ),
    ).toThrow(ResourceNotFoundError);
  });

  it("rejects a missing resource with the same not-found error", () => {
    expect(() =>
      requireOwnedResource<OwnedResource>(
        null,
        (value) => value.ownerId,
        "user-1",
        createNotFoundError,
      ),
    ).toThrow(ResourceNotFoundError);
  });
});
