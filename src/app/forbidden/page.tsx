import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <div className="container stack">
      <section className="pageHeader">
        <h1 className="pageTitle">无权访问</h1>
        <p className="sectionLead">当前账号没有访问该页面的权限。</p>
        <Link className="button" href="/">
          返回职位列表
        </Link>
      </section>
    </div>
  );
}
