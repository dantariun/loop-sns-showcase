import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { FAQ_CATEGORIES, FAQ_CATEGORY_LABEL, type FaqCategory } from '@/entities';
import {
  BODY_MAX,
  isSubmittable,
  TITLE_MAX,
  validateInquiry,
} from '@/features/support/inquiry-form';
import { useCreateInquiry } from '@/features/support/use-support';
import { cn } from '@/shared/lib/cn';
import { AppBar, Button, Screen, TextField } from '@/shared/ui';

/**
 * 1:1 문의 작성.
 *
 * 인증 폼과 같은 규칙 — 버튼은 늘 눌리고, 누르면 어디가 잘못됐는지 한꺼번에 드러난다.
 * 처음부터 막아 두면 **왜 못 보내는지**를 말해 줄 자리가 없다.
 */
export default function InquiryWriteScreen() {
  const router = useRouter();
  const createInquiry = useCreateInquiry();

  const [category, setCategory] = useState<FaqCategory>('ETC');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [touched, setTouched] = useState(false);

  const errors = validateInquiry({ category, title, body });

  const submit = () => {
    setTouched(true);
    if (!isSubmittable(errors) || createInquiry.isPending) return;

    createInquiry.mutate(
      { category, title, body },
      {
        onSuccess: (created) => {
          // 작성 화면을 방금 보낸 글로 **갈아끼운다**. push 로 쌓으면 뒤로가기가
          // 빈 작성 폼으로 돌아가 방금 보낸 문의를 한 번 더 보내게 된다.
          router.replace(`/support/inquiry?id=${created.id}`);
        },
        onError: (error) => Alert.alert('문의를 보내지 못했습니다', error.message),
      },
    );
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <AppBar showBack title="문의하기" />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView className="flex-1" keyboardShouldPersistTaps="handled">
          <Text className="px-screen pb-2 pt-5 text-xs font-bold uppercase text-content-hint">
            문의 유형
          </Text>
          <View className="flex-row flex-wrap gap-2 px-screen pb-4">
            {FAQ_CATEGORIES.map((value) => {
              const selected = value === category;
              return (
                <Pressable
                  key={value}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  onPress={() => setCategory(value)}
                  className={cn(
                    'h-9 justify-center rounded-full px-4',
                    selected ? 'bg-content' : 'border border-border',
                  )}
                >
                  <Text
                    className={cn(
                      'text-[13px] font-semibold',
                      selected ? 'text-bg' : 'text-content-secondary',
                    )}
                  >
                    {FAQ_CATEGORY_LABEL[value]}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <TextField
            label="제목"
            value={title}
            onChangeText={setTitle}
            placeholder="무엇에 대한 문의인가요?"
            counter={`${title.trim().length} / ${TITLE_MAX}`}
            error={touched ? errors.title : null}
          />

          <TextField
            label="내용"
            value={body}
            onChangeText={setBody}
            placeholder="언제, 어떤 화면에서, 무엇이 일어났는지 적어 주시면 빠르게 확인할 수 있습니다."
            multiline
            counter={`${body.trim().length} / ${BODY_MAX}`}
            error={touched ? errors.body : null}
          />

          <Text className="px-screen pt-4 text-xs leading-5 text-content-hint">
            답변은 고객센터 &gt; 1:1 문의 내역에서 확인할 수 있습니다.{'\n'}
            계정·결제 정보 같은 민감한 내용은 적지 말아 주세요.
          </Text>
        </ScrollView>

        <View className="border-t border-border px-screen py-3">
          <Button label="문의 보내기" onPress={submit} loading={createInquiry.isPending} />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
