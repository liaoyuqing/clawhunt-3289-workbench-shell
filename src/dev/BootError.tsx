export function BootError({ error }: { error: unknown }) {
  const message = error instanceof Error ? error.message : String(error);
  return (
    <div className="boot-error" data-testid="route-conflict-error">
      <div className="boot-error__badge">DEV ONLY</div>
      <h1 className="boot-error__title">路由注册冲突，应用拒绝启动</h1>
      <p className="boot-error__hint">
        两个模块注册了同一个 path。开发模式直接抛错，生产模式降级为 console.error
        并保留先注册者。修正 path 或模块名后刷新页面。
      </p>
      <pre className="boot-error__message" data-testid="route-conflict-message">
        {message}
      </pre>
      <p className="boot-error__hint">
        同一断言在 <code>tests/registry.conflict.test.tsx</code> 中离线执行。
      </p>
    </div>
  );
}
