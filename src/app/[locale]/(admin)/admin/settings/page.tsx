"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PRICING } from "@/lib/constants";

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold">설정</h1>

      <Card>
        <CardHeader>
          <CardTitle>멤버십 요금</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(PRICING.membership).map(([tier, price]) => {
            const labels: Record<string, string> = {
              ASSOCIATE: "준회원",
              REGULAR: "정회원",
              SILVER: "실버회원",
              GOLD: "골드회원",
            };
            return (
              <div key={tier} className="flex items-center gap-4">
                <Label className="w-24">{labels[tier]}</Label>
                <Input
                  type="number"
                  defaultValue={price}
                  className="max-w-[200px]"
                  disabled
                />
                <span className="text-sm text-muted-foreground">원/년</span>
              </div>
            );
          })}
          <p className="text-xs text-muted-foreground">
            * 요금 변경은 PricingPlan 테이블 또는 constants.ts에서 수정하세요.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>쿠폰 요금</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(PRICING.coupon).map(([type, price]) => {
            const labels: Record<string, string> = {
              JOB_SEEKING_30: "구직등록 30일",
              JOB_SEEKING_60: "구직등록 60일",
              JOB_POSTING_30: "구인등록 30일",
              JOB_POSTING_60: "구인등록 60일",
            };
            return (
              <div key={type} className="flex items-center gap-4">
                <Label className="w-32">{labels[type]}</Label>
                <Input
                  type="number"
                  defaultValue={price}
                  className="max-w-[200px]"
                  disabled
                />
                <span className="text-sm text-muted-foreground">원</span>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>이용권 요금</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <h4 className="text-sm font-medium">멤버십 회원</h4>
          {Object.entries(PRICING.credit.membership).map(([count, price]) => (
            <div key={count} className="flex items-center gap-4">
              <Label className="w-24">{count}개</Label>
              <Input
                type="number"
                defaultValue={price}
                className="max-w-[200px]"
                disabled
              />
              <span className="text-sm text-muted-foreground">원</span>
            </div>
          ))}
          <h4 className="text-sm font-medium mt-4">일반 회원</h4>
          {Object.entries(PRICING.credit.general).map(([count, price]) => (
            <div key={count} className="flex items-center gap-4">
              <Label className="w-24">{count}개</Label>
              <Input
                type="number"
                defaultValue={price}
                className="max-w-[200px]"
                disabled
              />
              <span className="text-sm text-muted-foreground">원</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
