import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useState } from "react";

import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { useAuth } from "../hooks/use-auth";

const forgotPasswordSchema = z.object({
  account: z.string().min(1, { message: "请输入账号。" }),
});

type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { resetPassword } = useAuth();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { account: "" },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setError("");
    try {
      await resetPassword(values.account);
      setSent(true);
      window.setTimeout(() => navigate("/login"), 1800);
    } catch (err: any) {
      setError(err.message || "操作失败，请稍后重试。");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-5 py-8">
      <div className="w-full max-w-[420px]">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold tracking-normal">找回密码</h1>
          <p className="text-sm text-muted-foreground">请输入账号，系统会模拟发送重置指引。</p>
        </div>

        {sent ? (
          <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            重置指引已发送，即将返回登录页。
          </div>
        ) : (
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="account" className="text-sm font-semibold">
                账号
              </Label>
              <Input
                id="account"
                type="text"
                placeholder="请输入账号"
                autoComplete="username"
                {...form.register("account")}
                className="h-12 rounded-lg px-4 text-base"
              />
              {form.formState.errors.account && (
                <p className="text-sm text-destructive">{form.formState.errors.account.message}</p>
              )}
            </div>

            {error && (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <Button type="submit" className="h-12 w-full rounded-lg text-base font-semibold">
              发送重置指引
            </Button>
          </form>
        )}

        <div className="mt-6 text-center text-sm text-muted-foreground">
          已想起密码？{" "}
          <Link to="/login" className="font-semibold text-primary hover:underline">
            返回登录
          </Link>
        </div>
      </div>
    </div>
  );
}
