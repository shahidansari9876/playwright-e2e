import path from "path";
import fs, { read } from "fs";
import { parse } from "csv-parse/sync";

/*
 *@param filepath
 
 @return array of object
 
 */
function readCsv(pathFile: string): any[] {
  const fileData = fs.readFileSync(pathFile, { encoding: "utf-8" });

  const csvDataArr = parse(fileData, {
    columns: true,
    trim: true,
    skip_empty_lines: true,
  });

  return csvDataArr;
}

export default { readCsv };
