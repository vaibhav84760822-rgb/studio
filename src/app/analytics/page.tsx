
'use client';

import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { menuData } from '@/lib/menu-data';
import { useMemo } from 'react';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function AnalyticsPage() {

  const topSellingItems = useMemo(() => {
    return [...menuData]
      .sort((a, b) => b.reviews - a.reviews)
      .slice(0, 5)
      .map(item => ({ name: item.name, 'Number of Reviews': item.reviews }));
  }, []);

  const ratingDistribution = useMemo(() => {
    const distribution = menuData.reduce((acc, item) => {
        const rating = Math.floor(item.rating);
        const key = `${rating}-${rating + 0.9}`;
        if (!acc[key]) {
            acc[key] = { name: key, count: 0 };
        }
        acc[key].count++;
        return acc;
    }, {} as Record<string, {name: string, count: number}>);

    return Object.values(distribution).sort((a, b) => a.name.localeCompare(b.name));
  }, []);

  const priceDistribution = useMemo(() => {
    const ranges = {
      '<$5': 0,
      '$5-$10': 0,
      '$10-$15': 0,
      '>$15': 0,
    };
    menuData.forEach(item => {
      if (item.price < 5) ranges['<$5']++;
      else if (item.price <= 10) ranges['$5-$10']++;
      else if (item.price <= 15) ranges['$10-$15']++;
      else ranges['>$15']++;
    });
    return Object.entries(ranges).map(([name, value]) => ({ name, value }));
  }, []);

  return (
    <div className="p-4">
      <header className="mb-6">
        <h1 className="text-2xl font-bold font-headline text-foreground">
          Analytics Dashboard
        </h1>
        <p className="text-muted-foreground text-sm">Showing insights based on current menu data.</p>
      </header>
      
      <div className="grid grid-cols-1 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Top 5 Most Popular Items</CardTitle>
            <CardDescription>Based on the number of reviews.</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topSellingItems} layout="vertical" margin={{ left: 30 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12 }} />
                <Tooltip cursor={{fill: 'hsl(var(--muted))'}} contentStyle={{backgroundColor: 'hsl(var(--card))'}}/>
                <Legend />
                <Bar dataKey="Number of Reviews" fill="hsl(var(--primary))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Item Ratings Distribution</CardTitle>
             <CardDescription>Shows the number of items in each rating range.</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={ratingDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip contentStyle={{backgroundColor: 'hsl(var(--card))'}}/>
                <Legend />
                <Line type="monotone" dataKey="count" name="Number of Items" stroke="hsl(var(--primary))" activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Price Range Distribution</CardTitle>
            <CardDescription>How item prices are distributed across different ranges.</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={priceDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                   {priceDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                 <Tooltip contentStyle={{backgroundColor: 'hsl(var(--card))'}}/>
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
