import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card mx-auto mt-10 flex max-w-md flex-col items-center gap-3 p-8 text-center">
      <h2 className="text-xl font-extrabold">화면을 찾을 수 없습니다</h2>
      <p className="text-sm text-muted">주소가 바뀌었거나 삭제된 화면입니다.</p>
      <Link href="/" className="btn-primary text-sm">
        통합 상황판으로 이동
      </Link>
    </div>
  );
}
