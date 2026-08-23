# 一句话经验

插件构建后必须同时在 profile 的 `package.json` 中添加依赖（`dependencies`）和 bundle 声明（`dsh.profile.bundles`），然后 `pnpm install` 并重启 `dsh web`，否则侧边栏不会出现按钮。
