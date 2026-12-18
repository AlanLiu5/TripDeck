import { plain } from "./plan.js";
export async function download(type, p, slides) {
  let blob;
  if (type === "pptx") {
    const { default: PptxGenJS } = await import("pptxgenjs");
    const doc = new PptxGenJS();
    doc.layout = "LAYOUT_WIDE";
    doc.author = "TripDeck";
    doc.title = p.title;
    for (const { bg, blocks } of slides) {
      const page = doc.addSlide();
      page.addImage({ data: bg, x: 0, y: 0, w: 1280 / 96, h: 7.5 });
      for (const b of blocks)
        page.addText(b.s, {
          x: b.x / 96,
          y: b.y / 96,
          w: (b.w + 5) / 96,
          h: b.h / 96,
          fontFace: b.serif ? "SimSun" : "Microsoft YaHei",
          fontSize: b.size * 0.73,
          color: b.color.slice(1),
          bold: b.bold,
          margin: 0,
          valign: "middle",
          paraSpaceAfter: 0,
          paraSpaceBefore: 0,
          fit: "shrink",
          lang: "zh-CN",
        });
    }
    blob = await doc.write({ outputType: "blob" });
  } else if (type === "pdf") {
    const { jsPDF } = await import("jspdf");
    const pdf = new jsPDF({
      orientation: "landscape",
      unit: "pt",
      format: [960, 540],
    });
    slides.forEach(({ image }, i) => {
      if (i) pdf.addPage();
      pdf.addImage(image, "JPEG", 0, 0, 960, 540);
    });
    blob = pdf.output("blob");
  } else {
    const { Document, Paragraph, TextRun, Packer } = await import("docx");
    const children = plain(p)
      .split("\n")
      .map((line, i) => {
        const day = line.startsWith("DAY ") || line.startsWith("费用估算");
        return new Paragraph({
          keepNext: day,
          keepLines: true,
          spacing: { before: day ? 260 : 0, after: 110 },
          children: [
            new TextRun({
              text: line,
              bold: day || i === 0,
              size: i === 0 ? 48 : day ? 30 : 23,
              color: day || i === 0 ? "13655B" : "243E42",
            }),
          ],
        });
      });
    blob = await Packer.toBlob(new Document({ sections: [{ children }] }));
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = p.title.replace(/[\\/:*?"<>|]/g, "_") + "." + type;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
