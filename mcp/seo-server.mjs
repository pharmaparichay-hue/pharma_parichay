#!/usr/bin/env node
/**
 * Pharma Parichay Autonomous SEO & Blog MCP Server (stdio JSON-RPC 2.0)
 * Connects Claude Desktop or Antigravity directly to /api/seo/agent.
 */

import readline from "node:readline";

const SITE_URL = (process.env.PP_SITE_URL || "http://localhost:3001").replace(/\/$/, "");
const API_KEY = process.env.PP_SEO_API_KEY || "";

const TOOLS = [
  {
    name: "seo_audit",
    description: "Run a live SEO & GEO audit of Pharma Parichay (score, missing meta, missing store geo/photos, blog count).",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "update_global_seo",
    description: "Update global SEO title template, default meta description, keywords, or store templates.",
    inputSchema: {
      type: "object",
      properties: {
        defaultTitle: { type: "string" },
        globalTitleTemplate: { type: "string" },
        defaultDescription: { type: "string" },
        defaultKeywords: { type: "string" },
        storeTitleTemplate: { type: "string" },
        storeDescriptionTemplate: { type: "string" },
        storeKeywordsTemplate: { type: "string" },
      },
    },
  },
  {
    name: "update_page_seo",
    description: "Update SEO title, meta description, and keywords for a specific route (e.g. /, /stores, /search, /plans, /blog).",
    inputSchema: {
      type: "object",
      properties: {
        route: { type: "string" },
        title: { type: "string" },
        description: { type: "string" },
        keywords: { type: "string" },
      },
      required: ["route"],
    },
  },
  {
    name: "update_store_seo",
    description: "Set custom SEO title, description, and keywords override for a specific medical store ID.",
    inputSchema: {
      type: "object",
      properties: {
        storeId: { type: "number" },
        seo_title: { type: "string" },
        seo_description: { type: "string" },
        seo_keywords: { type: "string" },
      },
      required: ["storeId"],
    },
  },
  {
    name: "update_llms_txt",
    description: "Update the /llms.txt AI assistant intro summary.",
    inputSchema: {
      type: "object",
      properties: { llmsIntro: { type: "string" } },
      required: ["llmsIntro"],
    },
  },
  {
    name: "list_blog_posts",
    description: "List all blog posts (draft and published) on Pharma Parichay.",
    inputSchema: {
      type: "object",
      properties: { status: { type: "string", enum: ["all", "published", "draft"] } },
    },
  },
  {
    name: "publish_blog_post",
    description: "Create or update an SEO blog post (Markdown) and auto-ping IndexNow.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "number" },
        slug: { type: "string" },
        title: { type: "string" },
        excerpt: { type: "string" },
        content: { type: "string" },
        category: { type: "string" },
        tags: { type: "array", items: { type: "string" } },
        seo_title: { type: "string" },
        seo_description: { type: "string" },
        seo_keywords: { type: "string" },
        status: { type: "string", enum: ["published", "draft"] },
      },
      required: ["title", "content"],
    },
  },
  {
    name: "delete_blog_post",
    description: "Delete a blog post by ID.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "number" } },
      required: ["id"],
    },
  },
  {
    name: "ping_indexnow",
    description: "Submit public URLs to IndexNow (Bing & ChatGPT Search) for fast indexing.",
    inputSchema: {
      type: "object",
      properties: { urls: { type: "array", items: { type: "string" } } },
    },
  },
];

async function callApi(action, args) {
  if (!API_KEY) {
    throw new Error("PP_SEO_API_KEY environment variable is not set.");
  }
  const res = await fetch(`${SITE_URL}/api/seo/agent`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({ action, ...(args || {}) }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data;
}

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });

rl.on("line", async (line) => {
  if (!line.trim()) return;
  let req;
  try {
    req = JSON.parse(line);
  } catch {
    return;
  }

  const { id, method, params } = req;

  if (method === "initialize") {
    return send({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: "pharma-parichay-seo", version: "1.0.0" },
      },
    });
  }

  if (method === "notifications/initialized") {
    return;
  }

  if (method === "tools/list") {
    return send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
  }

  if (method === "tools/call") {
    const toolName = params?.name;
    const args = params?.arguments || {};
    try {
      const data = await callApi(toolName, args);
      return send({
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
        },
      });
    } catch (err) {
      return send({
        jsonrpc: "2.0",
        id,
        result: {
          isError: true,
          content: [{ type: "text", text: err instanceof Error ? err.message : String(err) }],
        },
      });
    }
  }

  if (id !== undefined) {
    send({ jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } });
  }
});
