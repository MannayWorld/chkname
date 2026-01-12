import { NextRequest, NextResponse } from "next/server";

// RDAP servers for different TLDs
const RDAP_SERVERS: Record<string, string> = {
  com: "https://rdap.verisign.com/com/v1/domain/",
  net: "https://rdap.verisign.com/net/v1/domain/",
  org: "https://rdap.publicinterestregistry.org/rdap/domain/",
  io: "https://rdap.identitydigital.services/rdap/domain/",
  co: "https://rdap.identitydigital.services/rdap/domain/",
  xyz: "https://rdap.centralnic.com/xyz/domain/",
  dev: "https://rdap.nic.google/domain/",
  app: "https://rdap.nic.google/domain/",
  ai: "https://rdap.identitydigital.services/rdap/domain/",
  game: "https://rdap.centralnic.com/game/domain/",
};

async function checkDomain(
  name: string,
  tld: string
): Promise<{ available: boolean | null; url: string }> {
  const server = RDAP_SERVERS[tld];
  if (!server) {
    return { available: null, url: `https://${name}.${tld}` };
  }

  try {
    const resp = await fetch(`${server}${name}.${tld}`, {
      signal: AbortSignal.timeout(10000),
    });

    if (resp.status === 404) {
      return { available: true, url: `https://${name}.${tld}` };
    } else if (resp.status === 200) {
      return { available: false, url: `https://${name}.${tld}` };
    }
    return { available: null, url: `https://${name}.${tld}` };
  } catch {
    return { available: null, url: `https://${name}.${tld}` };
  }
}

async function checkXHandle(
  name: string
): Promise<{ available: boolean | null; url: string }> {
  const url = `https://api.twitter.com/i/users/username_available.json?username=${name}`;

  try {
    const resp = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      signal: AbortSignal.timeout(10000),
    });

    if (resp.status === 200) {
      const data = await resp.json();
      if (data.valid === true && data.reason === "available") {
        return { available: true, url: `https://x.com/${name}` };
      } else if (data.valid === false) {
        return { available: false, url: `https://x.com/${name}` };
      }
    }
    return { available: null, url: `https://x.com/${name}` };
  } catch {
    return { available: null, url: `https://x.com/${name}` };
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, domains = ["com"], platforms = ["x"] } = body;

    if (!name || typeof name !== "string") {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const cleanName = name.toLowerCase().trim();

    // Check all domains in parallel
    const domainChecks = await Promise.all(
      domains.map(async (tld: string) => {
        const result = await checkDomain(cleanName, tld);
        return { tld, ...result };
      })
    );

    // Check all platforms in parallel
    const platformChecks = await Promise.all(
      platforms.map(async (platform: string) => {
        if (platform === "x") {
          const result = await checkXHandle(cleanName);
          return { platform, ...result };
        }
        return { platform, available: null, url: "" };
      })
    );

    return NextResponse.json({
      name: cleanName,
      domains: domainChecks,
      platforms: platformChecks,
    });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
