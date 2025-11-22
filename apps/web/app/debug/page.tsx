import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

export default function DebugPage() {
  return (
    <div className="min-h-screen p-8 bg-background">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-foreground">Debug: shadcn/ui Components</h1>
          <p className="text-muted-foreground">Testing if components and styles are working</p>
        </div>

        {/* Basic Styling Test */}
        <Card>
          <CardHeader>
            <CardTitle>Styling Test</CardTitle>
            <CardDescription>Basic color and typography test</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-4 gap-4 h-20">
              <div className="bg-primary rounded p-4 text-primary-foreground">Primary</div>
              <div className="bg-secondary rounded p-4 text-secondary-foreground">Secondary</div>
              <div className="bg-muted rounded p-4 text-muted-foreground">Muted</div>
              <div className="bg-accent rounded p-4 text-accent-foreground">Accent</div>
            </div>
          </CardContent>
        </Card>

        {/* Button Test */}
        <Card>
          <CardHeader>
            <CardTitle>Button Variants</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <Button>Default</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="destructive">Destructive</Button>
            </div>
          </CardContent>
        </Card>

        {/* Badge Test */}
        <Card>
          <CardHeader>
            <CardTitle>Badge Variants</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <Badge>Default</Badge>
              <Badge variant="secondary">Secondary</Badge>
              <Badge variant="outline">Outline</Badge>
              <Badge variant="destructive">Destructive</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Input Test */}
        <Card>
          <CardHeader>
            <CardTitle>Form Elements</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input placeholder="Test input field" />
            <div className="flex gap-2">
              <Input placeholder="Email" />
              <Button>Subscribe</Button>
            </div>
          </CardContent>
        </Card>

        {/* Layout Test */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle>Card {i + 1}</CardTitle>
                <CardDescription>Testing responsive grid layout</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  This card tests responsive layout and hover effects.
                </p>
                <Button className="w-full">Action</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
















