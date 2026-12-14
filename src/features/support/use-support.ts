import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { repositories } from '@/data';
import { qk } from '@/data/query-keys';
import type { NewInquiryDraft } from '@/data/repositories';
import type { FaqCategory, Inquiry, Notice } from '@/entities';

/**
 * 고객센터 조회·작성 훅.
 *
 * 공지의 미읽음 수는 활동 알림과 **같은 규칙**을 따른다 — 목록 캐시를 먼저 고치고
 * 거기서 다시 세어 넣는다. 서버에 다시 물으면 뱃지가 한 박자 늦게 줄어든다.
 */

export function useNotices() {
  return useQuery({
    queryKey: qk.support.notices(),
    queryFn: () => repositories.support.notices(),
  });
}

export function useNotice(id: string) {
  return useQuery({
    queryKey: qk.support.notice(id),
    queryFn: () => repositories.support.notice(id),
    enabled: id.length > 0,
  });
}

/** 설정 화면의 점 — 목록을 열지 않아도 안 읽은 공지가 있는지 알아야 한다 */
export function useUnreadNoticeCount() {
  return useQuery({
    queryKey: qk.support.unreadNotices(),
    queryFn: () => repositories.support.unreadNoticeCount(),
  });
}

/**
 * 공지 읽음 처리.
 *
 * 상세에 들어간 순간 호출한다. 되돌릴 일이 없어 롤백 스냅샷을 두지 않는다 —
 * 실패해도 다음 목록 조회가 서버 값을 그대로 가져온다.
 */
export function useMarkNoticeRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => repositories.support.markNoticeRead(id),

    onMutate: (id) => {
      const list = queryClient.setQueryData<Notice[]>(qk.support.notices(), (old) =>
        old?.map((n) => (n.id === id ? { ...n, read: true } : n)),
      );
      if (list) {
        queryClient.setQueryData(qk.support.unreadNotices(), list.filter((n) => !n.read).length);
      }
      queryClient.setQueryData<Notice | null>(qk.support.notice(id), (old) =>
        old ? { ...old, read: true } : old,
      );
    },
  });
}

/** 카테고리가 null 이면 전체 */
export function useFaqs(category: FaqCategory | null) {
  return useQuery({
    queryKey: qk.support.faqs(category ?? 'ALL'),
    queryFn: () => repositories.support.faqs(category),
  });
}

export function useInquiries() {
  return useQuery({
    queryKey: qk.support.inquiries(),
    queryFn: () => repositories.support.inquiries(),
  });
}

export function useInquiry(id: string) {
  return useQuery({
    queryKey: qk.support.inquiry(id),
    queryFn: () => repositories.support.inquiry(id),
    enabled: id.length > 0,
  });
}

/**
 * 문의 등록.
 *
 * 낙관적으로 먼저 끼워 넣지 않는다. 등록 직후 내역으로 이동하는데,
 * 실패해 되돌리면 방금 본 항목이 눈앞에서 사라진다 —
 * 보낸 뒤에 목록을 받는 편이 덜 혼란스럽다.
 */
export function useCreateInquiry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (draft: NewInquiryDraft) => repositories.support.createInquiry(draft),
    onSuccess: (created) => {
      queryClient.setQueryData(qk.support.inquiry(created.id), created);
      // 목록 캐시에 직접 끼워 넣는다. 무효화만 걸면 뒤에 떠 있던 내역 화면이
      // 다시 그려질 때까지 방금 보낸 문의가 보이지 않는다 (시뮬레이터에서 확인).
      queryClient.setQueryData<Inquiry[]>(qk.support.inquiries(), (old) =>
        old ? [created, ...old] : old,
      );
    },
  });
}
