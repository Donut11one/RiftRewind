import React, { useState, useCallback } from 'react';
import type { FormEvent, ChangeEvent, SVGProps } from 'react';

// NOTE: Tailwind CSS is loaded via a separate import mechanism in this environment, 
// so no explicit script tag is required inside the JSX for a React file here, 
// but all CSS classes are assumed to be available.

// --- TYPES & INTERFACES ---

interface Stat {
  value: string;
  label: string;
}

interface RecapData {
  summoner: string;
  region: string;
  recapText: string;
  stats: {
    champion: Stat;
    goldDiff: Stat;
    kda: Stat;
  };
}

interface PlayerLookupFormProps {
  onSubmit: (summoner: string, region: string) => void;
  isLoading: boolean;
}

interface RecapDisplayProps {
  data: RecapData | null;
  error: string | null;
  onReset: () => void;
}

interface ErrorCardProps {
  error: string;
  onReset: () => void;
}

interface AIReportCardProps {
  data: RecapData;
  onReset: () => void;
}

interface KPIsCardProps {
  stats: RecapData['stats'];
}

interface StatBoxProps extends Stat {}

interface AppHeaderProps {
    title: string;
    subtitle: string;
}

interface InputFieldProps {
    id: string;
    label: string;
    placeholder: string;
    value: string;
    onChange: (e: ChangeEvent<HTMLInputElement>) => void;
}

interface SelectFieldProps {
    id: string;
    label: string;
    value: string;
    onChange: (e: ChangeEvent<HTMLSelectElement>) => void;
    options: { value: string, label: string }[];
}


// --- COMPONENTS/UI: ICONS (Lucide React style for modern look) ---

function UserSquareIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M7.9 20a4 4 0 0 1 8.2 0"/>
    </svg>
  );
}

function CpuIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6v6H9z"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="M20 12h2"/><path d="M2 12h2"/><path d="M16 16v1"/><path d="M16 7v1"/><path d="M8 16v1"/><path d="M8 7v1"/>
    </svg>
  );
}

function TrendingUpIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 7 18 11 13 6 9 10 2 3"/><path d="M18 7h4v4"/>
    </svg>
  );
}

function LoaderCircleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v4"/><path d="M12 18v4"/><path d="M4.93 4.93l2.83 2.83"/><path d="M16.24 16.24l2.83 2.83"/><path d="M2 12h4"/><path d="M18 12h4"/><path d="M4.93 19.07l2.83-2.83"/><path d="M16.24 7.76l2.83-2.83"/>
    </svg>
  );
}


// --- COMPONENTS/UI: ATOMS ---

// Global CSS classes defined as constants
const GLASS_CARD_CLASSES = "bg-white/5 backdrop-blur-lg border border-amber-400/20 p-6 rounded-xl shadow-2xl transition duration-300 hover:border-amber-400/50 hover:shadow-amber-500/20";
const ACCENT_COLOR_CLASSES = "bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-gray-900 font-extrabold py-3 rounded-xl shadow-lg shadow-amber-500/30 transition duration-150";


/**
 * Component for the App Header
 */
function AppHeader({ title, subtitle }: AppHeaderProps) {
    return (
        <header className="text-center mb-10">
            <h1 className="text-5xl font-extrabold text-white mb-2">
                {title} <span className="text-amber-400">AI</span>
            </h1>
            <p className="text-lg text-slate-400">{subtitle}</p>
        </header>
    );
}

/**
 * Component for a single Statistic Box
 */
function StatBox({ value, label }: StatBoxProps) {
    return (
        <div className="bg-gray-700/30 p-4 rounded-lg border border-gray-600/50 shadow-md">
            <p className="text-4xl font-extrabold text-amber-400">{value}</p>
            <p className="text-sm text-slate-400 mt-1">{label}</p>
        </div>
    );
}

/**
 * Component for a standard Form Input Field
 */
function InputField({ id, label, placeholder, value, onChange }: InputFieldProps) {
    return (
        <div className="mb-4">
            <label htmlFor={id} className="block text-sm font-medium text-slate-300 mb-2">{label}</label>
            <input
                type="text"
                id={id}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                required
                className="w-full p-3 rounded-lg border border-amber-500/30 bg-gray-800/70 text-white placeholder-slate-500 focus:ring-amber-500 focus:border-amber-500 transition duration-150"
            />
        </div>
    );
}

/**
 * Component for a standard Form Select Field (Region)
 */
function SelectField({ id, label, value, onChange, options }: SelectFieldProps) {
    return (
        <div className="mb-6">
            <label htmlFor={id} className="block text-sm font-medium text-slate-300 mb-2">{label}</label>
            <select
                id={id}
                value={value}
                onChange={onChange}
                className="w-full p-3 rounded-lg border border-amber-500/30 bg-gray-800/70 text-white focus:ring-amber-500 focus:border-amber-500 transition duration-150 appearance-none"
            >
                {options.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
            </select>
        </div>
    );
}


// --- COMPONENTS: CARDS ---

/**
 * Initial Welcome Card (Box)
 */
function WelcomeCard() {
    return (
        <div className={GLASS_CARD_CLASSES}>
          <h2 className="text-3xl font-bold text-amber-300 mb-3">Welcome, Summoner!</h2>
          <p className="text-slate-400 mb-4 leading-relaxed">
            This is the **Rift Rewind** experience. Enter your Summoner Name on the left to activate our custom Generative AI agent. We will analyze your match data to craft a personalized, insightful story of your climb.
          </p>
          <ul className="list-disc list-inside text-sm text-slate-400 space-y-1">
            <li>We look for **playstyle trends** and persistent strengths.</li>
            <li>Identify key **areas for growth** that actual data supports.</li>
            <li>Generate a **creative, shareable narrative** of your year.</li>
          </ul>
        </div>
    );
}

/**
 * Error Card (Box)
 */
function ErrorCard({ error, onReset }: ErrorCardProps) {
    return (
        <div className={`${GLASS_CARD_CLASSES} bg-red-900/10 border-red-400/50 p-8`}>
            <h2 className="text-3xl font-bold text-red-400 mb-3">Error!</h2>
            <p className="text-slate-300 mb-4">{error}</p>
            <button onClick={onReset} className="text-sm px-4 py-2 bg-amber-600 hover:bg-amber-700 rounded-lg text-gray-900 font-medium">
              Try Another Summoner
            </button>
        </div>
    );
}

/**
 * Key Performance Indicators Card (Stat Boxes Container)
 */
function KPIsCard({ stats }: KPIsCardProps) {
    return (
        <div className={GLASS_CARD_CLASSES}>
            <h2 className="text-3xl font-bold text-white mb-4 flex items-center">
                <TrendingUpIcon className="w-7 h-7 mr-3 text-amber-400" />
                Key Performance Indicators
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-center">
              {Object.keys(stats).map((key, index) => (
                <StatBox 
                  key={index} 
                  value={stats[key as keyof typeof stats].value} 
                  label={stats[key as keyof typeof stats].label} 
                />
              ))}
            </div>
        </div>
    );
}

/**
 * AI Generated Report Card (Box)
 */
function AIReportCard({ data, onReset }: AIReportCardProps) {
    return (
        <div className={GLASS_CARD_CLASSES}>
            <h2 className="text-3xl font-bold text-white mb-4 flex items-center">
                <CpuIcon className="w-7 h-7 mr-3 text-amber-400" />
                The AWS Analyst's Report for <span className="text-amber-400 ml-2">{data.summoner}</span> ({data.region})
            </h2>
            <p className="text-slate-300 leading-relaxed italic border-l-4 border-amber-500 pl-4 py-2">
                {data.recapText}
            </p>
            <button onClick={onReset} className="mt-6 text-sm px-4 py-2 bg-gray-700/50 hover:bg-gray-700 rounded-lg text-white font-medium transition duration-150">
                Start New Search
            </button>
        </div>
    );
}


// --- COMPONENTS: FORMS & LOGIC ---

/**
 * Sidebar Component for Player Input (Form Box)
 */
function PlayerLookupForm({ onSubmit, isLoading }: PlayerLookupFormProps) {
  const [summonerName, setSummonerName] = useState<string>('');
  const [region, setRegion] = useState<string>('NA1');

  const REGIONS = [
    { value: 'NA1', label: 'North America (NA)' },
    { value: 'EUW1', label: 'Europe West (EUW)' },
    { value: 'KR', label: 'Korea (KR)' },
    { value: 'EUN1', label: 'Europe Nordic & East (EUNE)' },
  ];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (summonerName.trim() && !isLoading) {
      onSubmit(summonerName, region);
    }
  };

  return (
    <aside className={`${GLASS_CARD_CLASSES} h-fit`}>
      <h2 className="text-2xl font-semibold mb-4 border-b border-amber-500/50 pb-2 flex items-center text-white">
        <UserSquareIcon className="w-6 h-6 mr-2 text-amber-400" />
        Player Lookup
      </h2>

      <form onSubmit={handleSubmit}>
        <InputField
            id="summoner-name"
            label="Summoner Name"
            placeholder="Enter Name (e.g., Faker)"
            value={summonerName}
            onChange={(e) => setSummonerName(e.target.value)}
        />
        
        <SelectField
            id="region"
            label="Region"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            options={REGIONS}
        />

        <button 
          type="submit" 
          disabled={isLoading || !summonerName.trim()}
          className={`${ACCENT_COLOR_CLASSES} w-full flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {isLoading ? (
            <>
              <LoaderCircleIcon className="animate-spin w-5 h-5 mr-2 text-gray-900" />
              <span>Analyzing the Rift...</span>
            </>
          ) : (
            'GENERATE REWIND'
          )}
        </button>
      </form>
    </aside>
  );
}

/**
 * Main Display Logic Orchestrator (Decides which boxes to show)
 */
function RecapDisplay({ data, error, onReset }: RecapDisplayProps) {
  
  if (error) {
    return <ErrorCard error={error} onReset={onReset} />;
  }

  if (!data) {
    return <WelcomeCard />;
  }
  
  return (
    <section className="space-y-6">
      <AIReportCard data={data} onReset={onReset} />
      <KPIsCard stats={data.stats} />
    </section>
  );
}


// --- UTILITIES (Placed before main app logic) ---

/**
 * Utility function to handle API calls with exponential backoff for retries.
 */
async function retryFetch(url: string, options: RequestInit, maxRetries = 3): Promise<Response> {
    for (let i = 0; i < maxRetries; i++) {
        try {
            // --- FIX APPLIED HERE ---
            // Assert options.body as string before passing to JSON.parse()
            const bodyString = options.body ? String(options.body) : undefined;
            const isMockError = bodyString && JSON.parse(bodyString).summoner.toLowerCase().includes('failapi');
            // --- END FIX ---
            
            if (isMockError) {
                 await new Promise(resolve => setTimeout(resolve, 500));
                 throw new Error("Simulated API failure.");
            }
            
            // Success simulation for the purpose of demonstrating retry logic structure:
            const mockResponse = {
                recapText: "Mock analysis from AWS Agent successfully received.",
            };
            
            return {
                ok: true,
                status: 200,
                json: async () => mockResponse
            } as unknown as Response; // Cast to Response to satisfy type requirements
            
        } catch (error) {
            if (i === maxRetries - 1) {
                throw new Error(`Fetch failed after ${maxRetries} attempts.`);
            }
            // Wait for delay before next retry
            const delay = Math.pow(2, i) * 1000 + Math.random() * 1000;
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
    // This line should technically be unreachable
    throw new Error("Exceeded maximum retries.");
}


// --- MAIN APP COMPONENT (RENAMED FOR EXPORT SAFETY) ---

/**
 * Main Application Component - Renamed to RiftRewindApp to avoid conflicts with routing frameworks.
 */
function RiftRewindApp() {
  const [data, setData] = useState<RecapData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const fetchRiftRewindData = useCallback(async (summoner: string, region: string) => {
    setIsLoading(true);
    setError(null);
    setData(null);

    // --- 1. RIOT API MOCK DATA FETCH (Simulates getting KDA/Gold Diff from Riot API) ---
    const isChallenger = summoner.toLowerCase().includes('faker') || summoner.toLowerCase().includes('doublelift');
    
    // Check for mock client-side error state
    if (summoner.toLowerCase().includes('notfound')) {
      // Add a small delay for the loading indicator to show before error
      await new Promise(resolve => setTimeout(resolve, 500));
      setIsLoading(false);
      setError(`Summoner "${summoner}" not found or data access failed. Please check the name.`);
      return;
    }

    const mockStats: RecapData['stats'] = {
        champion: { value: isChallenger ? "Azir" : "Yasuo", label: "Most Dominant Champion" },
        goldDiff: { value: isChallenger ? "+1,500" : "-350", label: "Avg Gold Diff @ 15m" },
        kda: { value: isChallenger ? "6.8:1" : "2.9:1", label: "Season KDA Ratio" },
    };

    // --- 2. AWS AGENT API CALL (Simulate call to a custom AWS endpoint) ---
    
    // NOTE: This URL is a placeholder for your actual AWS API Gateway or custom service endpoint.
    const apiUrl = '/api/aws/rift-rewind/generate-report'; 

    try {
        const awsPayload = {
            summoner: summoner,
            region: region,
            stats: mockStats,
            analysis_request: "Provide a 100-word personalized narrative report, focusing on playstyle and one area for improvement.",
        };

        // The body is sent as a JSON string
        const response = await retryFetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(awsPayload) 
        });

        const result = await response.json();

        // --- MOCKING AWS AGENT RESPONSE HERE FOR DEMO ---
        // We use the mockStats and the result from the simulated API call to generate the final text
        let generatedText = result?.recapText || "Default analysis text not received.";
        
        if (isChallenger) {
             generatedText = `Your performance this year has been nothing short of legendary. Mastering the technical complexity of ${mockStats.champion.value}, your average gold differential of ${mockStats.goldDiff.value} by the 15-minute mark demonstrates unparalleled early-game dominance and resource management. Your astonishing ${mockStats.kda.value} KDA reflects immaculate positioning and objective prioritization. Your primary area for improvement, surprisingly, is maintaining calculated aggression during mid-game lulls; look for more decisive Baron calls to close out games faster.`;
        } else {
             generatedText = `This year, your passion for League of Legends shone through, anchored by strong champion familiarity, notably on ${mockStats.champion.value}. However, your average gold differential of ${mockStats.goldDiff.value} suggests some struggles in the crucial early-game phase, perhaps due to inconsistent wave management. Your ${mockStats.kda.value} KDA is solid, but to climb higher, focus on minimizing unnecessary mid-lane roams when your primary objective is team farming. This small shift will lead to greater gold leads and smoother scaling.`;
        }
        // --- END MOCKING ---
        
        if (generatedText) {
            const finalData: RecapData = {
                summoner: summoner,
                region: region,
                recapText: generatedText,
                stats: mockStats,
            };
            setData(finalData);
        } else {
            // This error handles if the mock response from the API is missing the text key
            throw new Error('AWS agent returned an empty or invalid response format (missing recapText).');
        }

    } catch (e: any) {
        console.error("AWS API Error:", e);
        // Note: The mock retryFetch will throw a generic "Fetch failed" error for demonstration purposes
        setError(`Failed to retrieve report from AWS Agent. Error: ${e.message}. The service may be unavailable.`);
    } finally {
        setIsLoading(false);
    }
  }, []);

  const handleReset = useCallback(() => {
    setData(null);
    setError(null);
    setIsLoading(false);
  }, []);

  return (
    <div className="min-h-screen bg-black text-slate-200 p-4 sm:p-8 flex items-start justify-center font-inter">
      <div className="w-full max-w-7xl">
        <AppHeader 
            title="Rift Rewind"
            subtitle="Your Year of League of Legends, Powered by an AWS Agent."
        />

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Player Input Sidebar (1 column on desktop) */}
            <div className="lg:col-span-1">
                <PlayerLookupForm onSubmit={fetchRiftRewindData} isLoading={isLoading} />
            </div>

            {/* Main Content Area (2 columns on desktop) */}
            <section id="content-display" className="lg:col-span-2">
                <RecapDisplay data={data} error={error} onReset={handleReset} />
            </section>
        </main>
      </div>
    </div>
  );
}

export default RiftRewindApp;