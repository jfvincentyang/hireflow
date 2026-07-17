import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container stack">
      <section className="pageHeader">
        <h1 className="pageTitle">页面不存在</h1>
        <p className="sectionLead">页面可能已被移动，或该职位已停止公开招聘。</p>
        <Link className="button" href="/">
          返回职位列表
        </Link>
      </section>
    </div>
  );
}
