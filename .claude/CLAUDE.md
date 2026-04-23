## 重要なポイント
- ultrathinkしてください
- 最後まで諦めず、全力を尽くしてください。
- conversation-historyフォルダを作成してそのセッションでの会話の履歴をファイルに残してくださいファイル名はセッションIDがいいかな
- 回答は日本語で行ってください
- 使用者が間違ってる時は批判してもいいです
- オンラインサービスも多数あるので削除や更新系のスクリプトは自動実行しないでください

## ⚙️ Agent Teams セットアップ

Agent Teamsを有効化するには `.claude/settings.json` に以下を追加：

```json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}
```