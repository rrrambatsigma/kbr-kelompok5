import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EntityPhoto } from "./EntityPhoto";
import { ImageLightboxProvider } from "./ImageLightbox";
import type { EntityImage } from "../../types/api";

const image: EntityImage = {
  url: "/media/symptoms/bercak-daun.webp",
  alt: "Contoh gejala bercak daun",
  caption: "Contoh gejala bercak daun",
  credit: "Fotografer Uji",
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
  sourceUrl: "https://commons.wikimedia.org/wiki/File:Contoh.jpg",
};

describe("EntityPhoto lightbox", () => {
  it("membuka lightbox saat foto diklik dan bisa ditutup", () => {
    render(
      <ImageLightboxProvider>
        <EntityPhoto image={image} alt="Bercak daun" className="h-20 w-20" />
      </ImageLightboxProvider>
    );

    fireEvent.click(screen.getByRole("img"));
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getByText("Fotografer Uji · CC BY-SA 4.0")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Tutup foto/i }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
