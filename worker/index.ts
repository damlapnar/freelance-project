import handler from "vinext/server/fetch-handler";
import { runWithConnectorBinding } from "../lib/connector-context";
import type { ConnectorBinding } from "../lib/connector-contract.mjs";

import { referenceResponse } from "./references.mjs";
import { orderPhotoResponse } from "./order-photos.mjs";

const worker = {
  async fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext<{ CONNECTORS?: ConnectorBinding }>) {
    const url = new URL(request.url);
    const production = ["derapastryhouse.com", "www.derapastryhouse.com"].includes(url.hostname);
    if (url.pathname === "/robots.txt" && !production) return new Response("User-agent: *\nDisallow: /\n", { headers: { "Content-Type": "text/plain", "X-Robots-Tag": "noindex" } });
    if (url.pathname === "/sitemap.xml" && !production) return new Response("Not found", { status: 404, headers: { "X-Robots-Tag": "noindex" } });
    const orderPhoto = await orderPhotoResponse(request, env);
    if (orderPhoto) return orderPhoto;
    const oldPaths = ["/products","/gallery","/about","/locations","/contact","/custom-order","/policies"];
    if (["GET", "HEAD"].includes(request.method) && oldPaths.includes(url.pathname.replace(/\/$/, ""))) {
      url.pathname = url.pathname.replace(/\/$/, "") + ".html";
      request = new Request(url, request);
    }
    const reference = await referenceResponse(request, env);
    if (reference) return reference;
    let binding = ctx.props?.CONNECTORS;
    // Local preview emulates the same request-scoped capability. This branch and
    // the auxiliary service binding are absent from production builds.
    if (import.meta.env.DEV && !binding && env.CONNECTORS) {
      const preview = env.CONNECTORS;
      const expiresAt = Date.now() + 60_000;
      binding = {
        async getContext() {
          if (Date.now() >= expiresAt) return { status: "request_context_expired" };
          return preview.getContext?.() ?? { status: "binding_unavailable" };
        },
        async invoke(connectorId, actionName, args) {
          if (Date.now() >= expiresAt) {
            return { status: "request_context_expired", message: "This request has expired. Please try again." };
          }
          return preview.invoke(connectorId, actionName, args);
        },
      };
    }
    const response = await runWithConnectorBinding(binding, () => handler.fetch(request, env, ctx));
    if (response.headers.get("Content-Type")?.includes("text/html")) {
      const forms = ["/plan.html", "/plan-cake.html", "/plan-event.html", "/plan-catering.html", "/plan-office.html", "/plan-meeting.html", "/custom-order.html", "/request.html"];
      const normalized = url.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";
      const indexable = production && response.status === 200 && !forms.some(path => path.replace(/\.html$/, "") === normalized);
      const transformed = new HTMLRewriter().on('meta[name="robots"]', {
        element(element) { element.setAttribute("content", indexable ? "index,follow" : "noindex"); },
      }).transform(response);
      const headers = new Headers(transformed.headers);
      headers.set("X-Robots-Tag", indexable ? "index,follow" : "noindex");
      return new Response(transformed.body, { status: transformed.status, statusText: transformed.statusText, headers });
    }
    return response;
  },
};

export default worker;
