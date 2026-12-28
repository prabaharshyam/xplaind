// CP-2: a .zip file from a few small text files, stored without compression. Pure, so a starter kit needs no package.
import { crc32 } from "node:zlib";

/** 1 January 2027, 00:00, in the zip format's own date: the same bytes on every build. */
const DATE = ((2027 - 1980) << 9) | (1 << 5) | 1;

export function zip(files: { path: string; text: string }[]): Buffer {
  const locals: Buffer[] = [];
  const central: Buffer[] = [];
  let at = 0;
  for (const f of files) {
    const name = Buffer.from(f.path, "utf8");
    const body = Buffer.from(f.text, "utf8");
    const same = Buffer.alloc(26);
    same.writeUInt16LE(20, 0); // version needed
    same.writeUInt16LE(0x0800, 2); // names are UTF-8
    same.writeUInt16LE(DATE, 8);
    same.writeUInt32LE(crc32(body), 10);
    same.writeUInt32LE(body.length, 14);
    same.writeUInt32LE(body.length, 18);
    same.writeUInt16LE(name.length, 22);
    const local = Buffer.concat([Buffer.from("PK\x03\x04", "latin1"), same, name, body]);
    const tail = Buffer.alloc(14);
    tail.writeUInt32LE((0o100644 << 16) >>> 0, 6); // a normal file for the owner to edit
    tail.writeUInt32LE(at, 10);
    central.push(Buffer.concat([Buffer.from("PK\x01\x02\x14\x03", "latin1"), same, tail, name]));
    locals.push(local);
    at += local.length;
  }
  const dir = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.write("PK\x05\x06", 0, "latin1");
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(dir.length, 12);
  end.writeUInt32LE(at, 16);
  return Buffer.concat([...locals, dir, end]);
}
