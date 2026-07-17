import Link from "next/link";
import { Role } from "@prisma/client";
import type { SessionUser } from "@/lib/auth";
import { LogoutButton } from "@/components/logout-button";
import styles from "./site-header.module.css";

type SiteHeaderProps = {
  user: SessionUser | null;
};

export function SiteHeader({ user }: SiteHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.brand}>
          <span className={styles.brandMark}>职途招聘</span>
          <span className={styles.brandNote}>连接合适的人与合适的机会</span>
        </Link>

        <nav className={styles.nav}>
          <Link className={styles.navLink} href="/">
            职位
          </Link>
          {user?.role === Role.CANDIDATE ? (
            <Link className={styles.navLink} href="/my/applications">
              我的投递
            </Link>
          ) : null}
          {user?.role === Role.EMPLOYER ? (
            <>
              <Link className={styles.navLink} href="/employer">
                企业工作台
              </Link>
              <Link className={styles.navLink} href="/employer/jobs">
                职位管理
              </Link>
              <Link className={styles.navLink} href="/employer/applications">
                投递收件箱
              </Link>
            </>
          ) : null}
        </nav>

        <div className={styles.meta}>
          {user ? (
            <>
              <div className={styles.userBlock}>
                <span className={styles.userName}>{user.name}</span>
                <span className={styles.userMeta}>
                  {user.role === Role.EMPLOYER && user.company ? `${user.company.name} · 企业用户` : "求职者"}
                </span>
              </div>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link className="buttonGhost" href="/login">
                登录
              </Link>
              <Link className="button" href="/register/candidate">
                求职者注册
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
