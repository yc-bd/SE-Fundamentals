/** 코드에 나온 말: short meanings of the Python words an answer uses, for someone who sees them for the first time. */
export interface Word {
  word: string;
  means: string;
}

const WORDS: [RegExp, string, string][] = [
  [/\blen\(/, "len(x)", "x에 몇 개가 들어 있는지 세어 줘요. len([3, 5])는 2예요."],
  [/\brange\(/, "range(a, b)", "a부터 b 바로 앞까지의 수예요. range(3)은 0, 1, 2이고, range(1, 4)는 1, 2, 3이에요."],
  [/\benumerate\(/, "enumerate(x)", "번호와 값을 함께 꺼내요. ['a', 'b']라면 (0, 'a'), (1, 'b')가 나와요."],
  [/\bzip\(/, "zip(x, y)", "두 줄을 지퍼처럼 맞물려 같은 자리의 값끼리 묶어요."],
  [/\.append\(/, "x.append(v)", "리스트 x의 맨 뒤에 v를 붙여요."],
  [/\.pop\(/, "x.pop()", "맨 뒤의 값을 꺼내면서 지워요. 공책(딕셔너리)에서는 pop(이름)으로 그 이름의 기록을 꺼내요."],
  [/\.popleft\(/, "q.popleft()", "줄의 맨 앞 값을 꺼내면서 지워요."],
  [/\bsorted\(|\.sort\(/, "sorted(x), x.sort()", "작은 것부터 줄 세워요. sorted는 새 줄을 만들고, sort는 그 줄을 바로 바꿔요."],
  [/\blambda\b/, "key=lambda x: …", "무엇을 기준으로 줄 세울지 알려 주는 짧은 함수예요. 콜론 뒤가 기준이에요."],
  [/%/, "a % b", "a를 b로 나눈 나머지예요. 7 % 3은 1이에요."],
  [/\/\//, "a // b", "a를 b로 나눈 몫이에요. 7 // 3은 2예요."],
  [/\*\*/, "a ** b", "a를 b번 곱해요. 0.5번 곱하면 제곱근이에요."],
  [/[+\-*/]=/, "x += 1", "x에 1을 더한 값을 다시 x에 담아요. x = x + 1과 같아요."],
  [/\[::-1\]/, "x[::-1]", "거꾸로 뒤집은 것이에요. 'abc'면 'cba'예요."],
  [/\[-1\]/, "x[-1]", "맨 뒤의 값이에요. 길이를 몰라도 쓸 수 있어요."],
  [/\[[^\][]*[^\][:]:[^\][:]*\]|\[:[^\][:]+\]/, "x[a:b]", "a번부터 b번 바로 앞까지 잘라 낸 조각이에요. x[:3]은 앞의 세 개예요."],
  [/\bset\(|= \{\(|\.add\(/, "set", "겹치는 것이 없는 모음이에요. ‘이것이 있나?’를 아주 빨리 알려 줘요."],
  [/= \{\}|= \{0: |\.get\(|\.items\(|\.values\(/, "딕셔너리 { }", "‘이름표: 값’으로 적는 공책이에요. get(이름, 0)은 이름이 없으면 0을 줘요."],
  [/\bcontinue\b/, "continue", "아래 줄은 건너뛰고 다음 차례로 바로 가요."],
  [/\bbreak\b/, "break", "반복을 여기서 끝내요."],
  [/\bnonlocal\b/, "nonlocal", "안쪽 함수에서 바깥 함수의 변수를 고치겠다는 말이에요."],
  [/ if .+ else /, "a if 조건 else b", "조건이 맞으면 a, 아니면 b예요. 한 줄로 쓴 if예요."],
  [/\[.+ for .+ in .+\]/, "[… for x in …]", "하나씩 꺼내 계산한 값을 모아 새 리스트를 만들어요."],
  [/\bfloat\(['"]-?inf['"]\)/, "float('inf')", "어떤 수보다도 큰 수예요. ‘아직 모름’을 나타낼 때 써요."],
  [/\bint\(/, "int(x)", "글자 '3'을 수 3으로 바꿔요."],
  [/\.split\(/, "s.split()", "빈칸을 기준으로 글자를 나눠요. 괄호 안에 ':'를 쓰면 :에서 나눠요."],
  [/\.join\(/, "''.join(x)", "모은 글자를 한 줄로 이어 붙여요."],
  [/\bord\(|\bchr\(/, "ord, chr", "ord는 글자를 번호로, chr는 번호를 글자로 바꿔요. a는 97번이에요."],
  [/\bany\(|\ball\(/, "any, all", "any는 하나라도 맞으면 True, all은 모두 맞아야 True예요."],
  [/\babs\(/, "abs(x)", "-를 떼어 낸 크기예요. abs(-3)은 3이에요."],
  [/<<|>>/, "a << b, a >> b", "이진수(0과 1)로 쓴 a를 왼쪽이나 오른쪽으로 b칸 밀어요. 1 << b는 b번 스위치만 켠 수예요."],
  [/ & /, "a & b", "이진수에서 둘 다 1인 자리만 1로 남겨요. 집합이라면 양쪽에 모두 있는 것이에요."],
  [/ \|=? /, "a | b", "이진수에서 하나라도 1인 자리를 1로 만들어요."],
];

export const wordsOf = (answer: string): Word[] => {
  const code = answer
    .split("\n")
    .map((l) => l.replace(/\s*#.*$/, ""))
    .join("\n");
  return WORDS.filter(([re]) => re.test(code)).map(([, word, means]) => ({ word, means }));
};
