import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import type { Comment } from '@/entities';
import { cn } from '@/shared/lib/cn';
import { relativeTime } from '@/shared/lib/relative-time';
import { Avatar, BottomSheet, LoadingState, SheetAction } from '@/shared/ui';
import { useDeleteComment, useReplies } from './use-feed';

interface CommentRowProps {
  comment: Comment;
  /** 답글이면 한 단 들여쓴다 */
  nested?: boolean;
  onReply: (comment: Comment) => void;
  onEdit: (comment: Comment) => void;
}

/**
 * 댓글 한 줄.
 *
 * 답글은 기본적으로 접어 둔다. 댓글 하나에 답글이 열 개 달리면 다음 댓글이
 * 화면 밖으로 밀려나, 목록을 훑는 일이 불가능해진다.
 */
export function CommentRow({ comment, nested = false, onReply, onEdit }: CommentRowProps) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const { data: replies = [], isPending: repliesPending } = useReplies(comment.id, expanded);
  const remove = useDeleteComment(comment.postId);

  const confirmDelete = () => {
    setMenuOpen(false);
    Alert.alert(
      '댓글 삭제',
      comment.replyCount > 0
        ? `답글 ${comment.replyCount}개도 함께 삭제됩니다. 되돌릴 수 없습니다.`
        : '되돌릴 수 없습니다.',
      [
        { text: '취소', style: 'cancel' },
        { text: '삭제', style: 'destructive', onPress: () => remove.mutate(comment) },
      ],
    );
  };

  return (
    <View>
      <View className={cn('flex-row gap-3 px-screen py-2.5', nested && 'pl-14')}>
        <Pressable onPress={() => router.push(`/profile/${comment.author.id}`)}>
          <Avatar
            seed={comment.author.id}
            name={comment.author.displayName}
            size={nested ? 'xs' : 'sm'}
          />
        </Pressable>

        <View className="flex-1">
          <Text className="text-sm leading-5 text-content">
            <Text className="font-semibold">{comment.author.displayName}</Text>
            <Text>{`  ${comment.body}`}</Text>
          </Text>

          <View className="mt-0.5 flex-row items-center gap-3">
            <Text className="text-xs text-content-disabled">
              {relativeTime(comment.createdAt)} 전{comment.edited ? ' · 수정됨' : ''}
              {comment.likeCount > 0 ? ` · 좋아요 ${comment.likeCount}개` : ''}
            </Text>

            {/* 답글의 답글은 받지 않으므로 최상위 댓글에서만 띄운다 */}
            {nested ? null : (
              <Pressable hitSlop={6} onPress={() => onReply(comment)}>
                <Text className="text-xs font-semibold text-content-hint">답글 달기</Text>
              </Pressable>
            )}
          </View>

          {comment.replyCount > 0 ? (
            <Pressable
              accessibilityRole="button"
              hitSlop={6}
              onPress={() => setExpanded((v) => !v)}
              className="mt-1.5 flex-row items-center gap-2"
            >
              <View className="h-px w-6 bg-border" />
              <Text className="text-xs font-semibold text-content-hint">
                {expanded ? '답글 숨기기' : `답글 ${comment.replyCount}개 보기`}
              </Text>
            </Pressable>
          ) : null}
        </View>

        {/* 내 댓글에만 메뉴를 띄운다 — 남의 댓글은 수정·삭제할 수 없다 */}
        {comment.author.isMe ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="댓글 메뉴"
            hitSlop={8}
            onPress={() => setMenuOpen(true)}
          >
            <Text className="px-1 text-base leading-5 text-content-hint">⋯</Text>
          </Pressable>
        ) : null}
      </View>

      {expanded ? (
        repliesPending ? (
          <LoadingState />
        ) : (
          replies.map((reply) => (
            <CommentRow key={reply.id} comment={reply} nested onReply={onReply} onEdit={onEdit} />
          ))
        )
      ) : null}

      <BottomSheet visible={menuOpen} onClose={() => setMenuOpen(false)} title="내 댓글">
        <SheetAction
          label="수정"
          onPress={() => {
            setMenuOpen(false);
            onEdit(comment);
          }}
        />
        <SheetAction label="삭제" destructive onPress={confirmDelete} />
      </BottomSheet>
    </View>
  );
}
