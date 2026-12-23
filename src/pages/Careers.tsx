import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Briefcase, Globe, Heart, Zap, ArrowRight, ArrowUpRight, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import SiteHeader from '@/components/SiteHeader';
import Footer from '@/components/Footer';
import { SEO } from '@/components/SEO';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import emailjs from '@emailjs/browser';
import { useSearchParams } from 'react-router-dom';

const PERKS = [
  {
    title: 'Hybrid Work',
    description: 'Split your week between our Colombo office and working from home, with the flexibility to do your best work.',
    icon: Globe,
    color: 'text-blue-400',
    bg: 'bg-blue-400/10'
  },
  {
    title: 'Continuous Innovation',
    description: 'Work with cutting-edge tech. We are constantly exploring and building the future of digital experiences.',
    icon: Zap,
    color: 'text-purple-400',
    bg: 'bg-purple-400/10'
  },
  {
    title: 'Work Life Freedom',
    description: 'We trust our team. Enjoy flexible schedules and the freedom to balance your personal and professional life.',
    icon: Heart,
    color: 'text-rose-400',
    bg: 'bg-rose-400/10'
  },
  {
    title: 'Career Growth',
    description: 'Clear career pathways, mentorship, and a hefty learning budget to enhance your skills.',
    icon: Briefcase,
    color: 'text-amber-400',
    bg: 'bg-amber-400/10'
  }
];

const JOB_OPENINGS = [
  {
    id: 5,
    title: 'Junior Graphic Designer',
    department: 'Creative',
    location: 'Hybrid (Colombo)',
    type: 'Full-time',
    description: 'Design social media posts, ads, and brand visuals for our clients.',
    aboutRole: "We're looking for a Junior Graphic Designer to create clean, on-brand visuals for the clients we manage at Semantix Labs.",
    responsibilities: [
      "Designing social media posts, ads, and campaign graphics",
      "Following each client's brand guidelines",
      "Working with the marketing team to turn briefs into designs",
      "Making revisions based on feedback"
    ],
    requirements: [
      "A portfolio of design work (required)",
      "Working knowledge of Adobe Photoshop, Illustrator, Figma, or Canva",
      "A good eye for layout, color, and typography",
      "Willingness to learn and take feedback"
    ]
  },
  {
    id: 6,
    title: 'Social Media Manager',
    department: 'Marketing',
    location: 'Hybrid (Colombo)',
    type: 'Full-time',
    description: "Plan, post, and grow our clients' social media accounts.",
    aboutRole: "We're looking for a Social Media Manager to run and grow social media accounts for the brands we work with.",
    responsibilities: [
      "Managing client accounts on Instagram, Facebook, TikTok, and LinkedIn",
      "Planning content calendars and scheduling posts",
      "Writing captions and working with designers and video editors",
      "Tracking performance and sharing simple monthly reports"
    ],
    requirements: [
      "1+ years of experience managing social media for brands",
      "Good written English",
      "Familiarity with Meta Business Suite and scheduling tools",
      "Organized and able to handle multiple clients"
    ]
  },
  {
    id: 7,
    title: 'Intern Social Media Manager',
    department: 'Marketing',
    location: 'Hybrid (Colombo)',
    type: 'Internship',
    description: 'Learn social media management by helping our team run real client accounts.',
    aboutRole: "A hands-on internship for someone who wants to start a career in social media. You'll support our Social Media Manager on real client work.",
    responsibilities: [
      "Helping schedule posts and keep content calendars up to date",
      "Drafting captions and content ideas",
      "Researching trends and competitors",
      "Collecting performance numbers for reports"
    ],
    requirements: [
      "Interest in social media and marketing",
      "Good written English",
      "Willingness to learn and take initiative",
      "No prior experience required"
    ],
    benefits: [
      "Experience with real clients",
      "Mentorship from our marketing team",
      "Hybrid and flexible schedule"
    ]
  },
  {
    id: 8,
    title: 'Freelance Videographer',
    department: 'Creative',
    location: 'Hybrid (Colombo)',
    type: 'Freelance',
    description: 'Shoot short-form video content for our clients on a project basis.',
    aboutRole: "We're looking for a Freelance Videographer to shoot content for our clients on a project-by-project basis.",
    responsibilities: [
      "Shooting video and photos for client shoots (F&B, lifestyle, events)",
      "Capturing footage suited to Reels, TikTok, and Shorts",
      "Delivering organized raw footage, and basic edits when needed",
      "Showing up on time and following the shoot brief"
    ],
    requirements: [
      "A portfolio or showreel (required)",
      "Your own camera or a high-quality smartphone setup",
      "Basic lighting and audio know-how",
      "Reliable and easy to communicate with"
    ],
    benefits: [
      "Flexible, project-based work",
      "Paid per project"
    ]
  },
  {
    id: 9,
    title: 'Sales Executive',
    department: 'Marketing',
    location: 'On-site (Colombo)',
    type: 'Full-time',
    description: 'Find new clients and help businesses choose the right digital services.',
    aboutRole: "We're looking for a Sales Executive to join our Colombo office, bring in new clients for Semantix Labs and build strong relationships with them.",
    responsibilities: [
      "Finding and contacting potential clients",
      "Running intro calls and meetings to understand what they need",
      "Preparing proposals and quotes with our team",
      "Following up on leads and closing deals"
    ],
    requirements: [
      "1+ years of experience in sales or client-facing work",
      "Good spoken and written English",
      "Confident on calls and in meetings",
      "Interest in websites, apps, and digital marketing",
      "Able to work from our Colombo office"
    ]
  }
];

const FILTERS = ['All', 'Creative', 'Marketing', 'Development'];

// "Junior Graphic Designer" -> "junior-graphic-designer", used in /careers?role=<slug> links.
const toSlug = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const Careers = () => {
  const [searchParams] = useSearchParams();
  const [selectedJob, setSelectedJob] = useState<any>(
    () => JOB_OPENINGS.find((job) => toSlug(job.title) === searchParams.get('role')) ?? null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All');

  const formRef = useRef<HTMLFormElement>(null);

  const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_CAREERS_TEMPLATE_ID || import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

  const handleApplyClick = (job: any) => {
    setSelectedJob(job);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formRef.current) return;
    
    setIsSubmitting(true);

    if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID || !EMAILJS_PUBLIC_KEY) {
      console.error('EmailJS environment variables are missing.');
      toast.error("Configuration Error", {
        description: "Email service is not configured properly. Please check your environment variables."
      });
      setIsSubmitting(false);
      return;
    }

    try {
      await emailjs.sendForm(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        formRef.current,
        EMAILJS_PUBLIC_KEY
      );

      toast.success("Application Submitted Successfully!", {
        description: "Thank you for applying to Semantix Labs. We'll be in touch soon."
      });

      // Meta ads optimize for this event, so it must only fire once the application is sent.
      window.fbq?.('track', 'SubmitApplication', { content_name: selectedJob?.title });
      
      formRef.current.reset();
      setSelectedJob(null);
    } catch (error: any) {
      console.error('Detailed EmailJS error:', error);
      toast.error("Error sending application", {
        description: "Something went wrong. Please try again later or contact us directly."
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const jobPostingSchemas = JOB_OPENINGS.map((job) => ({
    "@context": "https://schema.org",
    "@type": "JobPosting",
    "title": job.title,
    "description": [job.aboutRole, "Responsibilities: " + job.responsibilities.join(". "), "Requirements: " + job.requirements.join(". ")].join(" "),
    "datePosted": "2026-12-20",
    "validThrough": "2027-03-31",
    "employmentType": job.type === "Full-time" ? "FULL_TIME" : job.type === "Internship" ? "INTERN" : "CONTRACTOR",
    "hiringOrganization": {
      "@type": "Organization",
      "name": "Semantix Labs",
      "sameAs": "https://semantixlabs.com",
      "logo": "https://semantixlabs.com/logo_favicon.png"
    },
    // All roles are based in Colombo; hybrid ones also allow remote days for applicants in Sri Lanka.
    "jobLocation": {
      "@type": "Place",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Colombo",
        "addressCountry": "LK"
      }
    },
    ...(job.location.startsWith("Hybrid") && {
      "jobLocationType": "TELECOMMUTE",
      "applicantLocationRequirements": {
        "@type": "Country",
        "name": "Sri Lanka"
      }
    })
  }));

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-purple-500/30 font-sans">
      <SEO
        title="Careers at Semantix Labs | Hybrid Digital Agency Jobs in Colombo"
        description="Join Semantix Labs, a digital agency in Colombo. We're hiring for social media, design, and video roles with hybrid work. Build with great people."
        keywords="Semantix Labs careers, hybrid jobs Colombo, digital agency jobs Sri Lanka, social media manager jobs, graphic designer jobs Colombo, marketing internship, videographer jobs"
        canonicalUrl="https://semantixlabs.com/careers"
      />
      {jobPostingSchemas.map((schema, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          "name": "Careers at Semantix Labs",
          "url": "https://semantixlabs.com/careers",
          "description": "Explore open roles at Semantix Labs, a premium digital agency in Colombo with hybrid work. Join our team of designers, marketers, and creators.",
          "breadcrumb": {
            "@type": "BreadcrumbList",
            "itemListElement": [
              { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://semantixlabs.com/" },
              { "@type": "ListItem", "position": 2, "name": "Careers", "item": "https://semantixlabs.com/careers" }
            ]
          }
        })}
      </script>
      
      <SiteHeader activePath="/careers" />

      {/* Hero Section */}
      <section className="relative pt-40 pb-20 px-6 md:px-12 lg:px-24 max-w-[1400px] mx-auto overflow-hidden">
        <div className="absolute top-1/4 right-0 w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px] -z-10 mix-blend-screen pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-[400px] h-[400px] bg-blue-600/20 rounded-full blur-[100px] -z-10 mix-blend-screen pointer-events-none" />

        <div className="text-center max-w-4xl mx-auto space-y-8 mt-12 md:mt-24">
          <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tight leading-tight">
            Build the <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">Future</span> With Us
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
            We are a collective of dreamers, builders, and storytellers. Help us push the boundaries of digital experiences and shape the next generation of web and media.
          </p>
          <div className="pt-6">
            <Button 
              size="lg" 
              className="bg-white text-black hover:bg-gray-200 rounded-full px-8 py-6 text-lg group shadow-xl shadow-white/5"
              onClick={() => {
                document.getElementById('openings')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              View Open Roles
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
        </div>
      </section>

      {/* Why Work With Us Section */}
      <section className="py-24 px-6 md:px-12 lg:px-24">
        <div className="max-w-[1400px] mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight">
              Why work at Semantix Labs?
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              We believe in doing our best work, and doing it together. Here are some of the ways we support our team.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {PERKS.map((perk, index) => {
              const Icon = perk.icon;
              return (
                <div 
                  key={index} 
                  className="group relative bg-white/[0.03] backdrop-blur-xl border border-white/5 rounded-3xl p-8 hover:bg-white/[0.06] transition-all duration-500 hover:-translate-y-2 overflow-hidden hover:shadow-2xl hover:shadow-purple-500/10"
                >
                  <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3", perk.bg)}>
                    <Icon className={cn("w-7 h-7", perk.color)} />
                  </div>
                  <h3 className="text-2xl font-semibold text-white mb-4">{perk.title}</h3>
                  <p className="text-gray-400 leading-relaxed text-sm">
                    {perk.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Career Openings Section */}
      <section id="openings" className="py-24 px-6 md:px-12 lg:px-24 bg-black/40">
        <div className="max-w-[1000px] mx-auto">
          <div className="mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight text-center">
              Career Openings
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto text-center">
              Find your next role and join our global mission.
            </p>

            <div className="flex flex-wrap justify-center gap-3 mt-10">
              {FILTERS.map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={cn(
                    "px-5 py-2 rounded-full text-sm font-semibold tracking-wide border transition-all duration-200",
                    activeFilter === filter
                      ? "bg-purple-500/20 text-purple-300 border-purple-500/40"
                      : "bg-white/[0.03] text-gray-400 border-white/10 hover:bg-white/[0.07] hover:text-white hover:border-white/20"
                  )}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            {JOB_OPENINGS.filter((job) => activeFilter === 'All' || job.department === activeFilter).map((job) => (
              <div 
                key={job.id} 
                className="group relative bg-white/[0.02] border border-white/5 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row gap-6 md:items-center justify-between hover:bg-white/[0.04] hover:border-white/10 transition-all duration-300 shadow-lg"
              >
                {/* Job Info */}
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold tracking-wide bg-purple-500/10 text-purple-300 border border-purple-500/20 uppercase">
                      {job.department}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold tracking-wide bg-blue-500/10 text-blue-300 border border-blue-500/20">
                      {job.location}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold tracking-wide bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                      {job.type}
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold text-white group-hover:text-purple-300 transition-colors">
                    {job.title}
                  </h3>
                  <p className="text-gray-400 text-sm max-w-2xl leading-relaxed">
                    {job.description}
                  </p>
                </div>

                {/* Apply Button */}
                <div className="shrink-0 pt-4 md:pt-0 border-t border-white/10 md:border-transparent mt-4 md:mt-0 items-center">
                  <Button 
                    variant="outline"
                    className="w-full md:w-auto mt-2 md:mt-0 bg-transparent text-white border-white/20 hover:bg-white hover:text-black rounded-full px-8 py-6 h-auto group-hover:border-white/50 transition-all text-base font-medium"
                    onClick={() => handleApplyClick(job)}
                  >
                    Apply Now
                    <ArrowUpRight className="ml-2 w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {JOB_OPENINGS.filter((job) => activeFilter === 'All' || job.department === activeFilter).length === 0 && (
            <div className="py-20 text-center border border-dashed border-white/20 rounded-3xl bg-white/5">
              <p className="text-gray-500 text-lg">No open positions in {activeFilter} at the moment.</p>
            </div>
          )}
        </div>
      </section>

      {/* Application Modal */}
      <Dialog open={!!selectedJob} onOpenChange={(open) => !open && setSelectedJob(null)}>
        <DialogContent className="sm:max-w-2xl md:max-w-3xl w-[90vw] bg-black/90 border-white/10 backdrop-blur-2xl text-white">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-2xl font-bold">Apply for {selectedJob?.title}</DialogTitle>
            <DialogDescription className="text-gray-400">
              {selectedJob?.department} · {selectedJob?.location} · {selectedJob?.type}
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="description" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6 bg-white/5 data-[state=active]:bg-white/10 p-1 rounded-xl">
              <TabsTrigger value="description" className="rounded-lg data-[state=active]:bg-white/10 data-[state=active]:text-white transition-all">Job Description</TabsTrigger>
              <TabsTrigger value="application" className="rounded-lg data-[state=active]:bg-purple-500/20 data-[state=active]:text-purple-300 transition-all">Application</TabsTrigger>
            </TabsList>
            
            <TabsContent value="description" className="space-y-4 pt-2 max-h-[60vh] overflow-y-auto pr-4 scrollbar-thin scrollbar-thumb-purple-500/50 scrollbar-track-white/5">
              <h4 className="font-semibold text-white text-lg">About the role</h4>
              <p className="text-gray-300 text-sm leading-relaxed">
                {selectedJob?.aboutRole || selectedJob?.description}
              </p>
              
              <h4 className="font-semibold text-white text-lg pt-4">What You'll Be Doing</h4>
              <ul className="list-disc pl-5 text-gray-300 text-sm space-y-2">
                {selectedJob?.responsibilities ? selectedJob.responsibilities.map((req: string, i: number) => (
                  <li key={i}>{req}</li>
                )) : (
                  <li>Driving high impact projects for Semantix Labs.</li>
                )}
              </ul>
              
              <h4 className="font-semibold text-white text-lg pt-4">What We're Looking For</h4>
              <ul className="list-disc pl-5 text-gray-300 text-sm space-y-2">
                {selectedJob?.requirements ? selectedJob.requirements.map((req: string, i: number) => (
                  <li key={i}>{req}</li>
                )) : (
                  <li>Strong passion and understanding of the digital agency space.</li>
                )}
              </ul>

              {selectedJob?.benefits && (
                <>
                  <h4 className="font-semibold text-white text-lg pt-4">What's In It For You?</h4>
                  <ul className="list-disc pl-5 text-gray-300 text-sm space-y-2">
                    {selectedJob.benefits.map((benefit: string, i: number) => (
                      <li key={i}>{benefit}</li>
                    ))}
                  </ul>
                </>
              )}
            </TabsContent>
            
            <TabsContent value="application">
              <form ref={formRef} onSubmit={onSubmit} className="space-y-4 mt-2">
                <input type="hidden" name="job_title" value={selectedJob?.title || ''} />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName" className="text-gray-300">Full Name <span className="text-rose-500">*</span></Label>
                    <Input id="fullName" name="user_name" required placeholder="John Doe" className="bg-white/5 border-white/10 focus-visible:ring-purple-500 text-white placeholder:text-gray-500" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-gray-300">E-Mail <span className="text-rose-500">*</span></Label>
                    <Input id="email" name="user_email" type="email" required placeholder="john@example.com" className="bg-white/5 border-white/10 focus-visible:ring-purple-500 text-white placeholder:text-gray-500" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-gray-300">Phone <span className="text-rose-500">*</span></Label>
                  <Input id="phone" name="phone" type="tel" required placeholder="+1 (555) 000-0000" className="bg-white/5 border-white/10 focus-visible:ring-purple-500 text-white placeholder:text-gray-500" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="resumeUrl" className="text-gray-300">CV/Resume Link (Google Drive, Notion, etc.) <span className="text-rose-500">*</span></Label>
                  <Input id="resumeUrl" name="resume_url" type="url" required placeholder="https://docs.google.com/..." className="bg-white/5 border-white/10 focus-visible:ring-purple-500 text-white placeholder:text-gray-500" />
                  <p className="text-xs text-gray-500">Please make sure the link is publicly accessible.</p>
                </div>

                <div className="space-y-2 pb-2">
                  <Label htmlFor="coverMessage" className="text-gray-300">Short Cover Message <span className="text-rose-500">*</span></Label>
                  <Textarea id="coverMessage" name="message" required placeholder="Why would you like to join Semantix Labs?" className="min-h-[100px] bg-white/5 border-white/10 focus-visible:ring-purple-500 text-white placeholder:text-gray-500 resize-none" />
                </div>

                <div className="flex items-start space-x-3 pt-2">
                  <Checkbox id="consent" required className="mt-1 border-white/20 data-[state=checked]:bg-purple-500 data-[state=checked]:border-purple-500" />
                  <div className="grid gap-1.5 leading-none">
                    <label htmlFor="consent" className="text-sm font-medium leading-none text-gray-300 peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                      I consent
                    </label>
                    <p className="text-xs text-gray-500">
                      I consent to Semantix Labs processing my application data.
                    </p>
                  </div>
                </div>

                <Button type="submit" disabled={isSubmitting} className="w-full mt-6 bg-white text-black hover:bg-gray-200 font-semibold py-6 rounded-xl text-md transition-all">
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Application"
                  )}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default Careers;
