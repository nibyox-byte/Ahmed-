import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useMotionValue, useSpring } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';
import { ArrowRight, Leaf, Shield, Heart, TrendingUp, Users, TreePine, Swords, RefreshCw } from 'lucide-react';
import { useGetConservationStats, getGetConservationStatsQueryKey, useListProducts, useListExperiences } from '@workspace/api-client-react';

// ─── Animated counter hook ───────────────────────────────────
function useAnimatedCounter(target: number, duration = 1500) {
  const motionVal = useMotionValue(0);
  const spring = useSpring(motionVal, { duration, bounce: 0 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    motionVal.set(target);
  }, [target, motionVal]);

  useEffect(() => {
    return spring.on('change', v => setDisplay(Math.round(v)));
  }, [spring]);

  return display;
}

// ─── Single stat card with animated number ───────────────────
function StatCard({
  icon: Icon,
  label,
  value,
  prefix = '',
  suffix = '',
  color,
  animate,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  color: string;
  animate: boolean;
}) {
  const count = useAnimatedCounter(animate ? value : 0);
  const formatted =
    value >= 1000
      ? count.toLocaleString('en-US', { maximumFractionDigits: 0 })
      : count.toLocaleString('en-US', { maximumFractionDigits: value < 10 ? 1 : 0 });

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={animate ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 0.5 }}
      className="relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 text-center overflow-hidden group hover:bg-white/10 transition-colors"
    >
      <div className={`mx-auto w-14 h-14 rounded-full ${color} flex items-center justify-center mb-4`}>
        <Icon className="h-7 w-7" />
      </div>
      <div className="text-3xl md:text-4xl font-bold font-serif text-white mb-1">
        {prefix}{formatted}{suffix}
      </div>
      <div className="text-sm text-gray-300 font-medium">{label}</div>
    </motion.div>
  );
}

// ─── Main page ────────────────────────────────────────────────
export default function Home() {
  const counterRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(counterRef, { once: true, margin: '-80px' });

  const { data: stats, dataUpdatedAt, refetch, isFetching } = useGetConservationStats({
    query: { queryKey: getGetConservationStatsQueryKey(), refetchInterval: 30_000, staleTime: 15_000 },
  });

  const { data: products } = useListProducts();
  const { data: experiences } = useListExperiences();

  const featuredProducts = products?.slice(0, 4) ?? [];
  const featuredExperiences = experiences?.slice(0, 3) ?? [];

  const lastUpdated = dataUpdatedAt
    ? new Date(dataUpdatedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : null;

  return (
    <div className="flex flex-col">
      {/* ── Hero ────────────────────────────────────────────── */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1549419141-8f55da251ee1?q=80&w=2070)' }}
        >
          <div className="absolute inset-0 bg-black/55" />
        </div>
        <div className="container relative z-10 mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl mx-auto space-y-6 text-white"
          >
            <span className="inline-block px-4 py-1 rounded-full bg-white/10 border border-white/20 text-sm tracking-widest uppercase text-gray-300 mb-2">
              Rwanda · Volcanoes National Park
            </span>
            <h1 className="text-5xl md:text-7xl font-serif font-bold leading-tight">
              Journey into the<br />Heart of Rwanda
            </h1>
            <p className="text-lg md:text-2xl text-gray-200 font-light">
              Experience authentic culture, support conservation, and discover the magic of the Volcanoes National Park.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
              <Button size="lg" className="h-14 px-8 text-lg w-full sm:w-auto" asChild>
                <Link href="/experiences">
                  Explore Experiences <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-14 px-8 text-lg w-full sm:w-auto bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white"
                asChild
              >
                <Link href="/products">Shop Artisan Crafts</Link>
              </Button>
            </div>
          </motion.div>
        </div>
        {/* scroll cue */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/50"
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center pt-2">
            <div className="w-1 h-2 bg-white/50 rounded-full" />
          </div>
        </motion.div>
      </section>

      {/* ── Live Conservation Impact Counter ────────────────── */}
      <section
        ref={counterRef}
        className="relative py-20 overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #1a3a1a 0%, #2d5a27 40%, #1e4020 70%, #3a2a10 100%)' }}
      >
        {/* texture overlay */}
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }} />

        <div className="container relative mx-auto px-4">
          <div className="text-center mb-12">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-emerald-300 text-sm font-medium mb-4">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                Live Impact — updates every 30 seconds
              </span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mb-3">
                Your Purchases Power Conservation
              </h2>
              <p className="text-gray-300 text-lg max-w-2xl mx-auto">
                Every booking and purchase flows directly into protecting Rwanda's mountain gorillas and the communities that guard them.
              </p>
            </motion.div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
            <StatCard
              icon={TrendingUp}
              label="Total Funding Raised"
              value={stats?.totalFundingRaised ?? 0}
              prefix="$"
              color="bg-emerald-500/20 text-emerald-300"
              animate={isInView}
            />
            <StatCard
              icon={Shield}
              label="Experience Bookings"
              value={stats?.totalBookings ?? 0}
              color="bg-teal-500/20 text-teal-300"
              animate={isInView}
            />
            <StatCard
              icon={Heart}
              label="Artisan Orders"
              value={stats?.totalOrders ?? 0}
              color="bg-amber-500/20 text-amber-300"
              animate={isInView}
            />
            <StatCard
              icon={Users}
              label="Families Supported"
              value={stats?.familiesSupported ?? 0}
              suffix="+"
              color="bg-orange-500/20 text-orange-300"
              animate={isInView}
            />
            <StatCard
              icon={Swords}
              label="Patrol Days Funded"
              value={stats?.patrolsFinanced ?? 0}
              color="bg-red-500/20 text-red-300"
              animate={isInView}
            />
            <StatCard
              icon={TreePine}
              label="Hectares Protected"
              value={stats?.habitatHectares ?? 0}
              color="bg-lime-500/20 text-lime-300"
              animate={isInView}
            />
          </div>

          {/* refresh strip */}
          <div className="flex items-center justify-center gap-3 text-gray-400 text-sm">
            {lastUpdated && (
              <span>Last updated: {lastUpdated}</span>
            )}
            <button
              onClick={() => refetch()}
              disabled={isFetching}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/10 hover:border-white/30 hover:text-white transition-colors disabled:opacity-40"
            >
              <RefreshCw className={`h-3 w-3 ${isFetching ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>
      </section>

      {/* ── Why We Exist ───────────────────────────────────── */}
      <section className="py-24 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-serif font-bold mb-4">Tourism That Protects</h2>
            <p className="text-muted-foreground text-lg">
              Every booking and purchase directly supports former poachers who are now the guardians of Rwanda's mountain gorillas.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Shield, title: 'Conservation', desc: 'Funding anti-poaching patrols and habitat protection across Volcanoes National Park.' },
              { icon: Heart, title: 'Community', desc: 'Providing sustainable income for over 100 local families year-round.' },
              { icon: Leaf, title: 'Culture', desc: 'Preserving traditional Rwandan arts, crafts, ceremonies, and oral histories.' },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="bg-background p-8 rounded-2xl border text-center space-y-4"
              >
                <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-6">
                  <item.icon className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold font-serif">{item.title}</h3>
                <p className="text-muted-foreground">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Experiences ────────────────────────────── */}
      {featuredExperiences.length > 0 && (
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="flex items-end justify-between mb-10">
              <div>
                <h2 className="text-3xl font-serif font-bold mb-2">Top Experiences</h2>
                <p className="text-muted-foreground">Immersive encounters with Rwanda's people and wildlife.</p>
              </div>
              <Button variant="outline" asChild>
                <Link href="/experiences">View all <ArrowRight className="ml-1 h-4 w-4" /></Link>
              </Button>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {featuredExperiences.map((exp, i) => (
                <motion.div
                  key={exp.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 }}
                  className="group rounded-2xl overflow-hidden border bg-card hover:shadow-lg transition-shadow"
                >
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={exp.images?.[0] ?? `https://images.unsplash.com/photo-1549419141-8f55da251ee1?q=80&w=600`}
                      alt={exp.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="px-2 py-1 bg-primary text-primary-foreground text-xs rounded-full font-medium">
                        {exp.category}
                      </span>
                    </div>
                  </div>
                  <div className="p-5 space-y-3">
                    <h3 className="font-bold font-serif text-lg leading-snug">{exp.title}</h3>
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-bold text-primary">${exp.price}</span>
                      <Button size="sm" asChild>
                        <Link href={`/experiences/${exp.id}`}>Book Now</Link>
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Featured Products ───────────────────────────────── */}
      {featuredProducts.length > 0 && (
        <section className="py-20 bg-card">
          <div className="container mx-auto px-4">
            <div className="flex items-end justify-between mb-10">
              <div>
                <h2 className="text-3xl font-serif font-bold mb-2">Artisan Shop</h2>
                <p className="text-muted-foreground">Handcrafted treasures made by Rwandan artisans.</p>
              </div>
              <Button variant="outline" asChild>
                <Link href="/products">Browse all <ArrowRight className="ml-1 h-4 w-4" /></Link>
              </Button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {featuredProducts.map((product, i) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="group rounded-2xl overflow-hidden border bg-background hover:shadow-lg transition-shadow"
                >
                  <div className="relative h-44 overflow-hidden bg-muted">
                    <img
                      src={product.images?.[0] ?? `https://images.unsplash.com/photo-1582538885592-e70a5d7ab3d3?q=80&w=400`}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4 space-y-2">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">{product.category}</p>
                    <h3 className="font-semibold leading-snug text-sm line-clamp-2">{product.name}</h3>
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-bold text-primary">${product.price}</span>
                      <Button size="sm" variant="outline" asChild>
                        <Link href={`/products/${product.id}`}>View</Link>
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA Banner ─────────────────────────────────────── */}
      <section
        className="relative py-24 overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #2d5a27 0%, #1a3a1a 100%)' }}
      >
        <div className="container mx-auto px-4 text-center text-white">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-2xl mx-auto space-y-6"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold">
              Be Part of the Story
            </h2>
            <p className="text-gray-300 text-lg">
              Join hundreds of visitors who've turned their Rwanda journey into a force for conservation. Your adventure begins here.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="bg-white text-primary hover:bg-gray-100 h-14 px-8 text-lg" asChild>
                <Link href="/experiences">Start Exploring</Link>
              </Button>
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 h-14 px-8 text-lg" asChild>
                <Link href="/about">Our Mission</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
