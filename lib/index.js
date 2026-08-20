import { defineTool } from "@deepseek-ai/dsh-tools";

const name = "断舍离决策";
const inject = ["tools"];

async function apply(ctx, _config) {
  ctx.tools.register(defineTool({
    name: "declutter_decide",
    description: "断舍离决策：按参数返回断舍离极简方案。",
    parameters: {"item":{"type":"string","description":"物品名称，默认三年没穿的外套"},"lastUsed":{"type":"string","description":"多久没用（1个月内/半年内/1年内/2年内/3年以上），默认3年以上"}},
    output: { schema: { type: "object", additionalProperties: false, properties: { output: { type: "json" } } }, render: (_a, v) => [{ type: "text", text: typeof v.output === "string" ? v.output : JSON.stringify(v.output, null, 2) }] },
    execute: async (args) => ((a) => {
  const item = a.item || "三年没穿的外套";
  const lastUsed = a.lastUsed || "3年以上";
  const usedMap = { "1个月内": 3, "半年内": 2, "1年内": 1, "2年内": 0, "3年以上": -1 };
  const u = usedMap[lastUsed] ?? 0;
  let verdict;
  if (u >= 3) verdict = "保留（常用物品）";
  else if (u === 2) verdict = "保留（季节性或低频使用）";
  else if (u === 1) verdict = "犹豫区：用「一年不用的就处理」原则判断";
  else verdict = "建议处理（超过1年没动，大概率不会再用了）";
  return { output: { item, lastUsed, score: u, verdict, note: "断舍离三问：①一年内用过吗 ②真的喜欢吗 ③现在需要吗；三问都否 → 处理。" } };
})(args),
  }));
}

export { apply, inject, name };
