import { describe, expect, it } from "vitest";

import { validTutorialsDone } from "./state";
import { TUTORIAL_IDS, tutorials } from "./TutorialsPanel";

describe("centro de aprendizaje", () => {
  it("ofrece tutoriales que existen", () => {
    expect(tutorials.map(t => t?.id)).toEqual([...TUTORIAL_IDS]);
  });

  it("filtra lo guardado de los tutoriales", () => {
    expect(validTutorialsDone(["memory", "x", "memory", 3], TUTORIAL_IDS)).toEqual(["memory"]);
    expect(validTutorialsDone("roto", TUTORIAL_IDS)).toEqual([]);
  });
});
