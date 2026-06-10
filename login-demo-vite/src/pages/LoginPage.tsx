import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Checkbox } from "../components/ui/checkbox";
import { AnimatedCharacters } from "../components/AnimatedCharacters";
import { useAuth } from "../hooks/use-auth";

const loginSchema = z.object({
  username: z.string().min(1, { message: "请输入账号。" }),
  password: z.string().min(1, { message: "请输入密码。" }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, user } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isPasswordActive, setIsPasswordActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const typingTimerRef = useRef<number>();

  useEffect(() => {
    if (user) navigate("/dashboard", { replace: true });
  }, [user, navigate]);

  useEffect(() => {
    return () => {
      window.clearTimeout(typingTimerRef.current);
    };
  }, []);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  });

  const password = form.watch("password");

  const markTyping = (field: "username" | "password") => {
    setIsTyping(true);
    setIsPasswordActive(field === "password");
    window.clearTimeout(typingTimerRef.current);
    typingTimerRef.current = window.setTimeout(() => {
      setIsTyping(false);
      setIsPasswordActive(false);
    }, 700);
  };

  const onSubmit = async (values: LoginFormValues) => {
    setIsLoading(true);
    setError("");
    try {
      await login(values.username, values.password);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "账号或密码错误，请重试。");
    } finally {
      setIsLoading(false);
    }
  };

  const togglePassword = () => {
    setShowPassword((current) => !current);
    markTyping("password");
  };

  return (
    <div className="grid min-h-screen overflow-hidden bg-background lg:grid-cols-2">
      <section className="relative hidden min-h-screen items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_72%_28%,rgba(232,215,84,0.28),transparent_30%),radial-gradient(circle_at_20%_72%,rgba(255,155,107,0.24),transparent_32%),linear-gradient(135deg,#989fb0,#667085_55%,#3f4754)] px-8 lg:flex">
        <div className="relative z-10 flex h-[500px] items-end justify-center">
          <AnimatedCharacters
            isTyping={isTyping}
            isPasswordActive={isPasswordActive}
            showPassword={showPassword}
            passwordLength={password.length}
          />
        </div>
      </section>

      <section className="flex min-h-screen min-w-0 items-center justify-center px-5 py-8">
        <div className="w-full max-w-[420px]">
          <div className="mb-9">
            <h1 className="mb-2 text-3xl font-bold tracking-normal">账号登录</h1>
            <p className="text-sm text-muted-foreground">请输入账号和密码进入系统</p>
          </div>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-sm font-semibold">
                账号
              </Label>
              <Input
                id="username"
                type="text"
                placeholder="请输入账号"
                autoComplete="username"
                {...form.register("username")}
                onInput={() => markTyping("username")}
                className="h-12 rounded-lg border-border/80 bg-background px-4 text-base focus-visible:ring-primary/20"
              />
              {form.formState.errors.username && (
                <p className="text-sm text-destructive">{form.formState.errors.username.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-semibold">
                密码
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="请输入密码"
                  autoComplete="current-password"
                  {...form.register("password")}
                  onInput={() => markTyping("password")}
                  className="h-12 rounded-lg border-border/80 bg-background px-4 pr-12 text-base focus-visible:ring-primary/20"
                />
                <button
                  type="button"
                  onClick={togglePassword}
                  className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  aria-label={showPassword ? "隐藏密码" : "显示密码"}
                  title={showPassword ? "隐藏密码" : "显示密码"}
                >
                  {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                </button>
              </div>
              {form.formState.errors.password && (
                <p className="text-sm text-destructive">{form.formState.errors.password.message}</p>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 text-sm">
              <label className="inline-flex cursor-pointer items-center gap-2 text-muted-foreground">
                <Checkbox id="remember" />
                <span>记住账号</span>
              </label>
              <Link to="/forgot-password" className="font-semibold text-primary hover:underline">
                忘记密码？
              </Link>
            </div>

            {error && (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <Button type="submit" className="h-12 w-full rounded-lg text-base font-semibold" disabled={isLoading}>
              {isLoading ? "登录中..." : "登录"}
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}
