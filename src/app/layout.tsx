import type { Metadata } from "next";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "职途招聘",
  description: "面向求职者与企业的轻量招聘平台。",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  return (
    <html lang="zh-CN">
      <body>
        <div className="appShell">
          <SiteHeader user={user} />
          <main className="siteMain">{children}</main>
          <footer className="siteFooter">
            <div className="container footerInner">
              <div>
                <p className="footerBrand">职途招聘</p>
                <p className="muted">
                  浏览职位、发布岗位、管理候选人，一站完成招聘流程。
                </p>
              </div>
              <p className="muted">轻量、清晰、可本地运行的招聘平台。</p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
