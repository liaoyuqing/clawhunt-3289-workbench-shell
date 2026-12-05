import "@testing-library/jest-dom/vitest";
import { transferableAbortController } from "node:util";

// jsdom 提供自己的 AbortController，而 Node 内置 fetch/undici 在校验 RequestInit.signal 时
// 只认 Node 的 AbortSignal，react-router 的 data router 每次导航都会 new Request，于是抛
// "RequestInit: Expected signal to be an instance of AbortSignal"。测试里统一成 Node 的实现。
const nativeAbortController = transferableAbortController().constructor as typeof AbortController;
Object.defineProperty(globalThis, "AbortController", {
  value: nativeAbortController,
  configurable: true,
  writable: true,
});
