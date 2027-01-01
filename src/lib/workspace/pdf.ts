import "server-only";

// A text-only PDF keeps financial documents downloadable on both Node and Workers.
function text(value: string) {
  return value.normalize("NFKD").replace(/\p{M}/gu,"").replace(/[^\x20-\x7e]/g,"?");
}

export function pdfDownload(title: string, source: string[], filename: string) {
  const lines = source.flatMap(line=>text(line).match(/.{1,86}/g) ?? [""]);
  const pages = Math.max(1,Math.ceil(lines.length/45));
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Count ${pages} /Kids [${Array.from({length:pages},(_,index)=>`${4+index*2} 0 R`).join(" ")}] >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>",
  ];
  const literal = (value: string) => "(" + text(value).replace(/[()\\]/g,"\\$&") + ")";
  for (let page=0;page<pages;page++) {
    const content = ["BT /F1 18 Tf 48 790 Td " + literal(title) + " Tj",
      "/F1 10 Tf 0 -28 Td 15 TL",
      ...lines.slice(page*45,(page+1)*45).map(line=>literal(line) + " Tj T*"),
      "ET",`BT /F1 9 Tf 48 46 Td ${literal(`Page ${page+1} of ${pages}`)} Tj ET\n`].join("\n");
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5+page*2} 0 R >>`,
      `<< /Length ${content.length} >>\nstream\n${content}endstream`);
  }
  let data = "%PDF-1.4\n";
  const offsets = objects.map((object,index)=>{
    const offset = data.length;
    data += `${index+1} 0 obj\n${object}\nendobj\n`;
    return offset;
  });
  const xref = data.length;
  data += `xref\n0 ${objects.length+1}\n0000000000 65535 f \n` +
    offsets.map(offset=>String(offset).padStart(10,"0") + " 00000 n \n").join("") +
    `trailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new Response(data,{headers:{
    "Content-Type":"application/pdf",
    "Content-Disposition":`attachment; filename="${filename.replace(/[^a-zA-Z0-9_.-]/g,"-")}.pdf"`,
    "Cache-Control":"private, no-store",
    "X-Content-Type-Options":"nosniff",
  }});
}

export function pdfMoney(amount: number, currency: string) {
  return currency + " " + (amount/100).toFixed(2);
}
