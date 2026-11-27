/** Dựng lại mỗi lần đổi trang nên hiệu ứng chạy lại */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-fade">{children}</div>;
}
