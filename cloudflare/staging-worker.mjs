import app from "../.open-next/worker.js";
import { isStagingOwner } from "./staging-access.mjs";

export default {
  async fetch(request, env, context) {
    if (!await isStagingOwner(request, env, context)) {
      return new Response("Access required", {
        status: 403,
        headers: {
          "Cache-Control": "private, no-store",
          "X-Robots-Tag": "noindex, nofollow",
        },
      });
    }

    const result = await app.fetch(request, env, context);
    const response = new Response(result.body, result);
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  },
};
