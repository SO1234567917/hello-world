# Verified Research AI

一个轻量的个人研究 AI 原型，探索如何用可追溯证据和结论依赖关系辅助知识纠错。欢迎共同实验和改进。

This prototype explores evidence-linked knowledge, dependency tracking and local model answers. It runs without dependencies on Node.js 20 or later.

## 快速开始

在项目目录运行

```sh
node src/cli.js demo
node --test
node src/evaluate.js
node src/cli.js search data/demo.json "等边三角形"
```

如已安装并启动 [Ollama](https://ollama.com/)，可选用本地模型回答问题

```sh
ollama pull qwen3:4b
node src/cli.js ask data/demo.json "等边三角形的内角是多少？"
```

默认使用本机 Ollama 的 `qwen3:4b`。可通过 `OLLAMA_MODEL` 环境变量选择已下载的其他模型。模型下载需要联网。

## 已实现

- 读取 JSON 知识记录，记录来源、审核状态和依赖关系。
- 简单中英文词项检索，排除未审核和依赖已撤回记录的结论。
- 撤回记录并列出受影响的结论，可将结果保存到新文件。
- 可选调用本地 Ollama，把检索结果提供给模型并要求引用记录 ID。
- 单元测试和一个小型检索演示评测。

```sh
node src/cli.js withdraw data/demo.json euclidean revised.json
```

命令将写入新文件，保留原始资料。演示资料仅用于展示流程。`reviewed` 是记录中的人工审核标记，程序不会自动证明来源可信或结论正确。模型生成的引用也需要人工核对。

## 当前边界

目前尚未实现自动联网研究、模型微调、自动事实核查或聊天界面。检索采用简单词项匹配，评测样本很少，结果无法证明整体推理能力。项目没有证明能超过 ChatGPT 或 Claude。

## 研究计划

1. 扩充带来源和适用条件的资料，建立独立测试集。
2. 比较普通检索和依赖追踪在资料撤回后的错误率。
3. 尝试按错误类型筛选训练数据，比较相同预算下的微调效果。
4. 测量答案正确性、引用准确性、耗时和内存占用，记录退步情况。

欢迎提交复现结果、问题和改进。参与方式见 [CONTRIBUTING.md](CONTRIBUTING.md)。代码采用 [MIT 许可证](LICENSE)。
