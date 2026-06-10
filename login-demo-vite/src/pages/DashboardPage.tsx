import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { LogOut, User } from "lucide-react";
import { useAuth } from "../hooks/use-auth";
import { Button } from "../components/ui/button";

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) navigate("/login", { replace: true });
  }, [user, navigate]);

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-5 py-8">
      <div className="w-full max-w-md text-center">
        <div className="mb-6 inline-flex size-20 items-center justify-center rounded-full bg-primary/10">
          <User className="size-10 text-primary" />
        </div>

        <h1 className="mb-2 text-3xl font-bold tracking-normal">登录成功</h1>
        <p className="mb-8 text-muted-foreground">
          当前账号：<span className="font-semibold text-foreground">{user.username}</span>
        </p>

        <div className="mb-8 rounded-lg border bg-card p-5 text-left text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">用户 ID</span>
            <span className="font-mono text-xs">{user.uid}</span>
          </div>
        </div>

        <div className="flex justify-center gap-3">
          <Button variant="outline" onClick={() => navigate("/login")}>
            返回登录
          </Button>
          <Button onClick={handleLogout}>
            <LogOut className="mr-1 size-4" />
            退出
          </Button>
        </div>
      </div>
    </div>
  );
}
