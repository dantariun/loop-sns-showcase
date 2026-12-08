import { useState } from 'react';
import { Alert } from 'react-native';
import type { PostReportReason } from '@/data/repositories';
import type { Post } from '@/entities';
import { BottomSheet, SheetAction } from '@/shared/ui';
import { useHidePost } from './use-feed';

interface PostMenuProps {
  post: Post;
  visible: boolean;
  onClose: () => void;
}

const REASONS: { value: PostReportReason; label: string }[] = [
  { value: 'spam', label: '스팸 또는 광고' },
  { value: 'inappropriate', label: '부적절한 내용' },
  { value: 'fake', label: '허위 정보' },
  { value: 'other', label: '기타' },
];

/**
 * 게시물 ⋯ 메뉴.
 *
 * 신고는 한 번 더 묻는다 — 사유를 고르는 단계가 곧 확인 절차다.
 * 내 글에는 신고·관심없음을 띄우지 않는다. 자기 글을 신고할 일은 없다.
 */
export function PostMenu({ post, visible, onClose }: PostMenuProps) {
  const [step, setStep] = useState<'menu' | 'report'>('menu');
  const hide = useHidePost();

  const close = () => {
    onClose();
    // 닫히는 애니메이션이 끝난 뒤 첫 단계로 — 닫는 순간 화면이 바뀌면 눈에 띈다
    setTimeout(() => setStep('menu'), 200);
  };

  const run = (reason?: PostReportReason) => {
    hide.mutate(
      { postId: post.id, reason },
      {
        onSuccess: () =>
          Alert.alert(
            reason ? '신고를 접수했습니다' : '이 게시물을 숨겼습니다',
            reason
              ? '검토 후 조치하겠습니다. 이 게시물은 피드에서 보이지 않습니다.'
              : '비슷한 게시물을 덜 보여드리겠습니다.',
          ),
      },
    );
    close();
  };

  if (post.author.isMe) {
    return (
      <BottomSheet visible={visible} onClose={close} title="내 게시물">
        <SheetAction
          label="삭제"
          hint="준비 중입니다"
          destructive
          disabled
          onPress={() => undefined}
        />
      </BottomSheet>
    );
  }

  return (
    <BottomSheet
      visible={visible}
      onClose={close}
      title={step === 'menu' ? `@${post.author.handle}` : '신고 사유를 골라 주세요'}
    >
      {step === 'menu' ? (
        <>
          <SheetAction
            label="관심 없음"
            hint="이 게시물을 피드에서 숨깁니다"
            onPress={() => run()}
          />
          <SheetAction label="신고" destructive onPress={() => setStep('report')} />
        </>
      ) : (
        REASONS.map((reason) => (
          <SheetAction key={reason.value} label={reason.label} onPress={() => run(reason.value)} />
        ))
      )}
    </BottomSheet>
  );
}
