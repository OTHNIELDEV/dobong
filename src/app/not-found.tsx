import Link from "next/link";

/** 없는 주소. 어느 화면 틀에도 속하지 않으므로 여백만 두고 표시한다. */
export default function NotFound() {
  return (
    <main className="px-4 py-10">
      <div className="card mx-auto flex max-w-md flex-col items-center gap-3 p-8 text-center">
        <h2 className="text-xl font-extrabold">화면을 찾을 수 없습니다</h2>
        <p className="text-sm text-muted">주소가 바뀌었거나 삭제된 화면입니다.</p>
        <Link href="/" className="btn-primary text-sm">
          통합 상황판으로 이동
        </Link>
      </div>
    </main>
  );
}
