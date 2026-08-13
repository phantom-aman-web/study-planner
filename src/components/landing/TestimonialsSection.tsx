import React from 'react';
import { Card } from '../ui/Card';
import { Star } from 'lucide-react';

export const TestimonialsSection: React.FC = () => {
  const testimonials = [
    {
      name: 'Sophia Chen',
      role: 'Pre-Med Student @ Stanford',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
      comment: 'StudyFlow helped me raise my GPA from 3.4 to 3.9 in one semester. The mini-calendar and Pomodoro widget are absolute lifesavers.',
      stars: 5,
    },
    {
      name: 'Alex Rivera',
      role: 'Computer Science Major @ MIT',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
      comment: 'The dashboard UI is stunning. The soft pastel cards and schedule timeline make managing 5 heavy CS courses feel completely effortless.',
      stars: 5,
    },
    {
      name: 'Emma Watson',
      role: 'Art & Design Senior',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
      comment: 'Finally a student planner that looks aesthetic and modern! No bloated enterprise junk, just clean task and subject tracking.',
      stars: 5,
    },
  ];

  return (
    <section className="py-20 bg-gray-50/80 border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl font-extrabold text-charcoal-900 tracking-tight">Loved by students worldwide</h2>
          <p className="mt-3 text-gray-500">Here is how StudyFlow transforms academic stress into organized momentum.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((item, idx) => (
            <Card key={idx} variant="white" className="flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1 mb-4 text-amber-400">
                  {[...Array(item.stars)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-gray-600 italic">"{item.comment}"</p>
              </div>

              <div className="flex items-center gap-3 mt-6 pt-4 border-t border-gray-100">
                <img src={item.avatar} alt={item.name} className="w-10 h-10 rounded-full object-cover" />
                <div>
                  <h4 className="text-sm font-bold text-charcoal-900">{item.name}</h4>
                  <span className="text-xs text-gray-400">{item.role}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
