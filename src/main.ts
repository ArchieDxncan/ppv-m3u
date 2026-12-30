import { promisify } from "util";
import { Ppv, PpvStreamStub } from "./ppv";
import * as FS from "fs";

const m3uList: Record<string, null | ((stream: PpvStreamStub) => boolean)> = {
    "full": null,
    "24-7": (stream) => {
        const monthAgo = Date.now() / 1000 - 86400 * 30;
        return monthAgo > stream.starts_at;
    },
    "event": (stream) => {
        const monthAgo = Date.now() / 1000 - 86400 * 30;
        return monthAgo < stream.starts_at;
    }
};

FS.mkdirSync("m3u", {
    recursive: true
});
FS.mkdirSync("xml", {
    recursive: true
});

function loadMirrors(): string[] {
    const mirrors: unknown = JSON.parse(FS.readFileSync("mirrors.json", "utf8"));
    if (!Array.isArray(mirrors) || !mirrors.every((mirror) => typeof mirror === "string")) {
        throw new Error(`mirrors.json must contain an array of base URL strings.`);
    }

    return [...new Set(mirrors.map((mirror) => {
        let url: URL;
        try {
            url = new URL(mirror);
        } catch {
            throw new Error(`Invalid mirror base URL in mirrors.json: ${mirror}`);
        }
        if ((url.protocol !== "http:" && url.protocol !== "https:") || url.pathname !== "/" || url.search || url.hash) {
            throw new Error(`Invalid mirror base URL in mirrors.json: ${mirror}`);
        }
        return url.origin;
    }))];
}

async function main() {
    const mirrors = loadMirrors();
    if (mirrors.length === 0) {
        throw new Error(`No mirrors configured. Add working mirror base URLs to mirrors.json.`);
    }

    let ppv: Ppv | undefined;
    for (const mirror of mirrors) {
        const candidate = new Ppv(mirror);
        try {
            await candidate.getStreams();
            ppv = candidate;
            console.log(`Mirror ${mirror} is working.`);
            break;
        } catch (error) {
            console.warn(`Mirror ${mirror} is not working; trying another mirror.`, error);
        }
    }

    if (!ppv) {
        throw new Error(`None of the mirrors in mirrors.json returned a working streams API.`);
    }

    for (const [name, criteria] of Object.entries(m3uList)) {
        console.log(`Generating M3U "${name}"...`);
        const data = await ppv.generateM3U(criteria || undefined);
        console.log(`Generated M3U successfully; writing to disk...`);
        await promisify(FS.writeFile)(`m3u/${name}.m3u`, data.m3u);
        await promisify(FS.writeFile)(`xml/${name}.xml`, data.xml);
        console.log(`Saved M3U successfully.`);
    }
}

main().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
});
