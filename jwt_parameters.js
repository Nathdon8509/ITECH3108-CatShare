import * as djwt from "https://deno.land/x/djwt@v2.4/mod.ts";

export const secretKey = await crypto.subtle.generateKey(
  { name: "HMAC", hash: "SHA-512" },
  true,
  ["sign", "verify"],
);


export const algorithm = "HS512";