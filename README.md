# 寧安大典 (Nerispedia)

基于 MediaWiki 1.46.3 的 wiki，Docker 部署，自定义 Material Design 皮肤 Nerispedia。

- **MediaWiki**：1.46.3
- **数据库**：PostgreSQL
- **皮肤**：Nerispedia（基于 Material Components Web）
- **扩展**（git 子模块）：VisualEditor、MobileFrontend、CodeMirror、Auth_remoteuser、RealNames
- **认证**：Logto OIDC 单点登录（经 oauth2-proxy 网关；匿名可读，登录后编辑）
