-- 清理现有对象
DROP TABLE IF EXISTS chat_messages CASCADE;
DROP TABLE IF EXISTS conversations CASCADE;
DROP FUNCTION IF EXISTS update_updated_at_column CASCADE;
DROP INDEX IF EXISTS chat_messages_order_idx;
DROP INDEX IF EXISTS idx_conversations_user_id;
DROP INDEX IF EXISTS idx_chat_messages_conversation_id;
DROP INDEX IF EXISTS idx_chat_messages_created_at;

-- 创建更新时间触发器
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 会话表
CREATE TABLE conversations (
  id VARCHAR PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  user_id UUID REFERENCES auth.users(id),
  title TEXT
);

-- 会话表索引
CREATE INDEX idx_conversations_user_id ON conversations(user_id);
CREATE INDEX idx_conversations_updated_at ON conversations(updated_at DESC);

-- 会话表触发器
CREATE TRIGGER update_conversations_updated_at
    BEFORE UPDATE ON conversations
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 对话记录表
CREATE TABLE chat_messages (
  id VARCHAR PRIMARY KEY,
  conversation_id VARCHAR REFERENCES conversations(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  parent_id VARCHAR REFERENCES chat_messages(id),
  CONSTRAINT non_empty_question CHECK (length(trim(question)) > 0),
  CONSTRAINT non_empty_answer CHECK (length(trim(answer)) > 0)
);

-- 消息表索引
CREATE INDEX idx_chat_messages_conversation_id ON chat_messages(conversation_id);
CREATE INDEX idx_chat_messages_created_at ON chat_messages(created_at);
CREATE INDEX idx_chat_messages_user_id ON chat_messages(user_id);
CREATE INDEX idx_chat_messages_parent_id ON chat_messages(parent_id);

-- 删除现有的策略
DROP POLICY IF EXISTS "Users can view own conversations" ON conversations;
DROP POLICY IF EXISTS "Users can insert own conversations" ON conversations;
DROP POLICY IF EXISTS "Users can view own chat messages" ON chat_messages;
DROP POLICY IF EXISTS "Users can insert own chat messages" ON chat_messages;
DROP POLICY IF EXISTS "Service role bypass RLS for conversations" ON conversations;
DROP POLICY IF EXISTS "Service role bypass RLS for chat_messages" ON chat_messages;

-- 启用并强制 RLS
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations FORCE ROW LEVEL SECURITY;
ALTER TABLE chat_messages FORCE ROW LEVEL SECURITY;

-- 用户策略
CREATE POLICY "Users can view own conversations"
  ON conversations
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own conversations"
  ON conversations
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- 用户可以访问自己的会话消息
CREATE POLICY "Users can view own chat messages"
  ON chat_messages
  FOR SELECT
  TO authenticated
  USING (
    conversation_id IN (
      SELECT id FROM conversations WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own chat messages"
  ON chat_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    conversation_id IN (
      SELECT id FROM conversations WHERE user_id = auth.uid()
    )
  );

-- 服务端策略
CREATE POLICY "Service role bypass RLS for conversations"
  ON conversations
  FOR ALL
  TO service_role
  USING (true);

CREATE POLICY "Service role bypass RLS for chat_messages"
  ON chat_messages
  FOR ALL
  TO service_role
  USING (true);

-- 授予权限
GRANT ALL ON conversations TO service_role;
GRANT ALL ON chat_messages TO service_role;

-- 为 chat_messages 表启用 RLS
alter table chat_messages enable row level security;

-- 创建插入策略
create policy "Users can insert their own messages" on chat_messages
    for insert 
    with check (auth.uid() = user_id);

-- 创建读取策略
create policy "Users can read their own messages" on chat_messages
    for select
    using (auth.uid() = user_id);

-- 创建更新策略
create policy "Users can update their own messages" on chat_messages
    for update
    using (auth.uid() = user_id);

-- 创建删除策略
create policy "Users can delete their own messages" on chat_messages
    for delete
    using (auth.uid() = user_id);
