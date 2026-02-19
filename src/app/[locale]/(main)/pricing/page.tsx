import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, Crown, CreditCard, Ticket } from "lucide-react";
import { PRICING } from "@/lib/constants";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function PricingPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <PricingContent />;
}

function PricingContent() {
  const t = useTranslations("pricing");
  const tm = useTranslations("membership");
  const tc = useTranslations("common");
  const tcr = useTranslations("credit");
  const tco = useTranslations("coupon");

  const membershipTiers = [
    {
      tier: "ASSOCIATE" as const,
      name: tm("associate"),
      description: tm("associateDesc"),
      price: PRICING.membership.ASSOCIATE,
      freeViews: PRICING.freeResumeViews.ASSOCIATE,
      features: [tm("freeJobPosting")],
      highlighted: false,
    },
    {
      tier: "REGULAR" as const,
      name: tm("regular"),
      description: tm("regularDesc"),
      price: PRICING.membership.REGULAR,
      freeViews: PRICING.freeResumeViews.REGULAR,
      features: [
        tm("freeJobPosting"),
        tm("freeApplicantView"),
        tm("freeResumeView", { count: PRICING.freeResumeViews.REGULAR }),
      ],
      highlighted: false,
    },
    {
      tier: "SILVER" as const,
      name: tm("silver"),
      description: tm("silverDesc"),
      price: PRICING.membership.SILVER,
      freeViews: PRICING.freeResumeViews.SILVER,
      features: [
        tm("freeJobPosting"),
        tm("freeApplicantView"),
        tm("freeResumeView", { count: PRICING.freeResumeViews.SILVER }),
      ],
      highlighted: true,
    },
    {
      tier: "GOLD" as const,
      name: tm("gold"),
      description: tm("goldDesc"),
      price: PRICING.membership.GOLD,
      freeViews: PRICING.freeResumeViews.GOLD,
      features: [
        tm("freeJobPosting"),
        tm("freeApplicantView"),
        tm("freeResumeView", { count: PRICING.freeResumeViews.GOLD }),
      ],
      highlighted: false,
    },
  ];

  const couponOptions = [
    {
      type: "JOB_SEEKING_30",
      name: tco("jobSeeking30"),
      price: PRICING.coupon.JOB_SEEKING_30,
      duration: 30,
    },
    {
      type: "JOB_SEEKING_60",
      name: tco("jobSeeking60"),
      price: PRICING.coupon.JOB_SEEKING_60,
      duration: 60,
    },
    {
      type: "JOB_POSTING_30",
      name: tco("jobPosting30"),
      price: PRICING.coupon.JOB_POSTING_30,
      duration: 30,
    },
    {
      type: "JOB_POSTING_60",
      name: tco("jobPosting60"),
      price: PRICING.coupon.JOB_POSTING_60,
      duration: 60,
    },
  ];

  const creditPacks = [
    { amount: 10, label: tcr("pack10") },
    { amount: 20, label: tcr("pack20") },
    { amount: 30, label: tcr("pack30") },
  ];

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold mb-2">{t("title")}</h1>
        <p className="text-muted-foreground text-lg">{t("subtitle")}</p>
      </div>

      {/* Membership Plans */}
      <section className="mb-16">
        <div className="flex items-center gap-2 mb-6">
          <Crown className="h-5 w-5 text-primary" />
          <h2 className="text-2xl font-bold">{t("membershipPlans")}</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {membershipTiers.map((tier) => (
            <Card
              key={tier.tier}
              className={`relative ${
                tier.highlighted
                  ? "border-primary shadow-lg ring-2 ring-primary/20"
                  : ""
              }`}
            >
              {tier.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary">추천</Badge>
                </div>
              )}
              <CardHeader className="text-center pb-2">
                <CardTitle className="text-lg">{tier.name}</CardTitle>
                <p className="text-sm text-muted-foreground">{tier.description}</p>
              </CardHeader>
              <CardContent className="text-center">
                <div className="mb-4">
                  {tier.price === 0 ? (
                    <span className="text-3xl font-bold">{tc("free")}</span>
                  ) : (
                    <>
                      <span className="text-3xl font-bold">
                        {tier.price.toLocaleString()}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {tc("won")}{tm("perYear")}
                      </span>
                    </>
                  )}
                </div>

                <Separator className="my-4" />

                <ul className="space-y-2 text-sm text-left">
                  {tier.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6">
                  {tier.price === 0 ? (
                    <Button variant="outline" className="w-full" disabled>
                      {tm("current")}
                    </Button>
                  ) : (
                    <Link href="/mypage/credits">
                      <Button
                        className="w-full"
                        variant={tier.highlighted ? "default" : "outline"}
                      >
                        {tm("selectTier")}
                      </Button>
                    </Link>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Coupon Prices */}
      <section className="mb-16">
        <div className="flex items-center gap-2 mb-6">
          <Ticket className="h-5 w-5 text-primary" />
          <h2 className="text-2xl font-bold">{t("couponPrices")}</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {couponOptions.map((coupon) => (
            <Card key={coupon.type}>
              <CardContent className="py-6 text-center">
                <h3 className="font-semibold mb-2">{coupon.name}</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  {coupon.duration}{tc("day")}
                </p>
                <p className="text-2xl font-bold text-primary mb-4">
                  {coupon.price.toLocaleString()}
                  <span className="text-sm font-normal">{tc("won")}</span>
                </p>
                <Link href="/mypage/coupons">
                  <Button variant="outline" className="w-full">
                    구매하기
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Credit Prices */}
      <section>
        <div className="flex items-center gap-2 mb-6">
          <CreditCard className="h-5 w-5 text-primary" />
          <h2 className="text-2xl font-bold">{t("creditPrices")}</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* General Prices */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("forGeneral")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {creditPacks.map((pack) => {
                  const price =
                    PRICING.credit.general[
                      pack.amount as keyof typeof PRICING.credit.general
                    ];
                  return (
                    <div
                      key={pack.amount}
                      className="flex items-center justify-between p-3 rounded-lg border"
                    >
                      <div>
                        <span className="font-medium">{pack.label}</span>
                        <span className="text-sm text-muted-foreground ml-2">
                          ({Math.round(price / pack.amount).toLocaleString()}{tc("won")}/회)
                        </span>
                      </div>
                      <span className="font-bold text-lg">
                        {price.toLocaleString()}{tc("won")}
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Membership Prices */}
          <Card className="border-primary/30">
            <CardHeader>
              <div className="flex items-center gap-2">
                <CardTitle className="text-base">{t("forMembership")}</CardTitle>
                <Badge variant="secondary">할인</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {creditPacks.map((pack) => {
                  const generalPrice =
                    PRICING.credit.general[
                      pack.amount as keyof typeof PRICING.credit.general
                    ];
                  const memberPrice =
                    PRICING.credit.membership[
                      pack.amount as keyof typeof PRICING.credit.membership
                    ];
                  const discount = Math.round(
                    ((generalPrice - memberPrice) / generalPrice) * 100
                  );

                  return (
                    <div
                      key={pack.amount}
                      className="flex items-center justify-between p-3 rounded-lg border"
                    >
                      <div>
                        <span className="font-medium">{pack.label}</span>
                        <Badge variant="destructive" className="ml-2 text-xs">
                          {discount}% OFF
                        </Badge>
                      </div>
                      <div className="text-right">
                        <span className="text-sm text-muted-foreground line-through mr-2">
                          {generalPrice.toLocaleString()}
                        </span>
                        <span className="font-bold text-lg text-primary">
                          {memberPrice.toLocaleString()}{tc("won")}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="text-center mt-8">
          <Link href="/mypage/credits">
            <Button size="lg">
              이용권 구매하기
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
