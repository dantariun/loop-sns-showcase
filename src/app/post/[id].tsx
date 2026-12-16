import { useLocalSearchParams } from 'expo-router';
import { Send, X } from 'lucide-react-native';
import { useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { Comment } from '@/entities';
import { CommentRow } from '@/features/feed/comment-row';
import { PostDetailSkeleton } from '@/features/feed/feed-skeleton';
import { PostCard } from '@/features/feed/post-card';
import { useAddComment, useComments, useEditComment, usePost } from '@/features/feed/use-feed';
import { useThemeColor } from '@/shared/lib/use-theme-color';
import { AppBar, EmptyState, ErrorState, Screen } from '@/shared/ui';

/** 입력창이 무엇을 하고 있는지 — 새 댓글 · 답글 · 수정 */
type Composing =
  | { mode: 'comment' }
  | { mode: 'reply'; target: Comment }
  | { mode: 'edit'; target: Comment };

export default function PostDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [draft, setDraft] = useState('');
  const [composing, setComposing] = useState<Composing>({ mode: 'comment' });
  const inputRef = useRef<TextInput>(null);

  const { data: post, isPending, isError, refetch } = usePost(id);
  const { data: comments = [] } = useComments(id);
  const addComment = useAddComment(id);
  const editComment = useEditComment(id);

  const hintColor = useThemeColor('content-hint');
  const brand = useThemeColor('brand');

  const busy = addComment.isPending || editComment.isPending;
  const canSend = draft.trim().length > 0 && !busy;

  const reset = () => {
    setDraft('');
    setComposing({ mode: 'comment' });
  };

  const startReply = (target: Comment) => {
    setComposing({ mode: 'reply', target });
    setDraft('');
    inputRef.current?.focus();
  };

  const startEdit = (target: Comment) => {
    setComposing({ mode: 'edit', target });
    // 고치는 중이니 원문에서 출발한다 — 빈 칸에서 다시 쓰게 하면 수정이 아니다
    setDraft(target.body);
    inputRef.current?.focus();
  };

  const submit = () => {
    if (!canSend) return;
    const body = draft.trim();

    if (composing.mode === 'edit') {
      editComment.mutate({ commentId: composing.target.id, body }, { onSuccess: reset });
      return;
    }

    addComment.mutate(
      { body, parentId: composing.mode === 'reply' ? composing.target.id : null },
      { onSuccess: reset },
    );
  };

  if (isPending) {
    return (
      <Screen>
        <AppBar showBack title="게시물" />
        <PostDetailSkeleton />
      </Screen>
    );
  }

  if (isError) {
    return (
      <Screen>
        <AppBar showBack title="게시물" />
        <ErrorState onRetry={refetch} />
      </Screen>
    );
  }

  if (!post) {
    return (
      <Screen>
        <AppBar showBack title="게시물" />
        <EmptyState title="게시물을 찾을 수 없습니다" />
      </Screen>
    );
  }

  return (
    <Screen edges={['top', 'bottom']}>
      <AppBar showBack title="게시물" />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* 목록에 flex-1 이 없으면 내용 높이만큼만 차지해 스크롤이 먹지 않는다 */}
        <FlatList
          className="flex-1"
          data={comments}
          keyExtractor={(c) => c.id}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={<PostCard post={post} />}
          ListEmptyComponent={<EmptyState title="첫 댓글을 남겨보세요" />}
          renderItem={({ item }) => (
            <CommentRow comment={item} onReply={startReply} onEdit={startEdit} />
          )}
        />

        {/* 무엇을 하는 중인지 — 입력창 위에 띄우고 X 로 빠져나온다 */}
        {composing.mode !== 'comment' ? (
          <View className="flex-row items-center gap-2 border-t border-border bg-surface px-screen py-2">
            <Text className="flex-1 text-xs text-content-hint" numberOfLines={1}>
              {composing.mode === 'reply'
                ? `@${composing.target.author.handle} 님에게 답글 다는 중`
                : '댓글 수정 중'}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="취소"
              hitSlop={8}
              onPress={reset}
            >
              <X size={16} color={hintColor} />
            </Pressable>
          </View>
        ) : null}

        {/* 댓글 입력 */}
        <View className="flex-row items-center gap-2 border-t border-border px-screen py-2">
          <TextInput
            ref={inputRef}
            value={draft}
            onChangeText={setDraft}
            placeholder={composing.mode === 'reply' ? '답글 달기…' : '댓글 달기…'}
            placeholderTextColor={hintColor}
            onSubmitEditing={submit}
            returnKeyType="send"
            className="h-10 flex-1 rounded-full bg-surface px-4 text-[15px] text-content"
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={composing.mode === 'edit' ? '댓글 수정' : '댓글 등록'}
            disabled={!canSend}
            onPress={submit}
            className={canSend ? '' : 'opacity-40'}
          >
            <Send size={22} color={brand} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
