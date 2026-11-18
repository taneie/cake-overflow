export type AffiliateAd = {
  id: string
  title: string
  description: string
  href: string
  imageSrc: string
  trackingSrc: string
  width: number
  height: number
}

export const affiliateBanners: readonly AffiliateAd[] = [
  {
    id: 'metalbox',
    title: 'METALBOX',
    description: '好きなものを、自分へのご褒美に。',
    href: 'https://px.a8.net/svt/ejp?a8mat=4BGO4M+9IXPZU+44IY+5ZEMP',
    imageSrc: 'https://www24.a8.net/svt/bgt?aid=261118246576&wid=002&eno=01&mid=s00000019249001005000&mc=1',
    trackingSrc: 'https://www15.a8.net/0.gif?a8mat=4BGO4M+9IXPZU+44IY+5ZEMP',
    width: 468,
    height: 60,
  },
  {
    id: 'kakko',
    title: 'kakko',
    description: 'いつもの空間に、ちいさなときめき。',
    href: 'https://px.a8.net/svt/ejp?a8mat=4BGO4M+A7CHSQ+51NQ+BXQOH',
    imageSrc: 'https://www25.a8.net/svt/bgt?aid=261118246617&wid=002&eno=01&mid=s00000023543002005000&mc=1',
    trackingSrc: 'https://www11.a8.net/0.gif?a8mat=4BGO4M+A7CHSQ+51NQ+BXQOH',
    width: 400,
    height: 400,
  },
  {
    id: 'casaneo',
    title: 'casaneo',
    description: 'ひと息に、甘いご褒美を。',
    href: 'https://px.a8.net/svt/ejp?a8mat=4BGO4M+9XTK4A+32PK+BXYE9',
    imageSrc: 'https://www21.a8.net/svt/bgt?aid=261118246601&wid=002&eno=01&mid=s00000014348002006000&mc=1',
    trackingSrc: 'https://www18.a8.net/0.gif?a8mat=4BGO4M+9XTK4A+32PK+BXYE9',
    width: 300,
    height: 250,
  },
  {
    id: 'runny-cheese',
    title: 'RUNNY CHEESE',
    description: '今日のがんばりに、チーズスイーツ。',
    href: 'https://px.a8.net/svt/ejp?a8mat=4BGO4M+9H5F6I+5BUO+5YZ75',
    imageSrc: 'https://www26.a8.net/svt/bgt?aid=261118246573&wid=002&eno=01&mid=s00000024864001003000&mc=1',
    trackingSrc: 'https://www14.a8.net/0.gif?a8mat=4BGO4M+9H5F6I+5BUO+5YZ75',
    width: 300,
    height: 250,
  },
]
