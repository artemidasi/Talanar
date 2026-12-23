import { Test } from "@nestjs/testing";
import type { TestingModule } from "@nestjs/testing";

import { beforeEach, describe, expect, it } from "@jest/globals";

import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";

describe("AppController", () => {
  let controller: AppController;

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    controller = moduleRef.get(AppController);
  });

  it("returns an ok health payload", () => {
    expect(controller.getHealth()).toMatchObject({
      status: "ok",
      service: "talanar-backend",
    });
  });
});
