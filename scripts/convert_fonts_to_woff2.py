from pathlib import Path

from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]
FONT_DIR = ROOT / "fonts" / "daimler"
FONT_FILES = (
    "CorporateSDemi.ttf",
    "CorporateA-Regular.ttf",
)


def main() -> None:
    for filename in FONT_FILES:
        source = FONT_DIR / filename
        destination = source.with_suffix(".woff2")

        if not source.is_file():
            raise FileNotFoundError(f"No se encuentra la fuente original: {source}")

        font = TTFont(source)
        font.flavor = "woff2"
        font.save(destination)
        print(f"Convertida: {source.name} -> {destination.name}")


if __name__ == "__main__":
    main()
