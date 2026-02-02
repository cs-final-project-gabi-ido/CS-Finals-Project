import { useQuery } from "@tanstack/react-query";
import { Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { fetchAllTaggers, fetchAllTags, fetchTagsLogs } from '../../services/taggerService.js';
import CompletionRate from './graphs/CompletionRate.jsx';
import TaggerPerformance from './graphs/TaggerPerformance.jsx';
import TaggersMistakes from './graphs/TaggersMistakes.jsx';
import TaggersTags from './graphs/TaggersTags.jsx';
import TweetsAnalytics from './graphs/TweetsAnalytics.jsx';
import './Analytics.css';

const Analytics = () => {
    const navigate = useNavigate()

    const {
        data: taggers,
    } = useQuery({
        queryKey: ["taggers"],
        queryFn: fetchAllTaggers,
    });

    const {
        data: tags,
    } = useQuery({
        queryKey: ["tags"],
        queryFn: fetchAllTags,
    });
    const {
        data: tagLogs,
    } = useQuery({
        queryKey: ["tagLogs"],
        queryFn: fetchTagsLogs,
    });

    const normalizeKeywords = (arr = []) => Array.from(
        new Set((arr || []).filter(Boolean).map((k) => k.trim()).filter(Boolean))
    ).sort();
    const keywordsMatch = (a = [], b = []) => {
        const normA = normalizeKeywords(a);
        const normB = normalizeKeywords(b);
        return JSON.stringify(normA) === JSON.stringify(normB);
    };


    const regularTaggers = taggers ? taggers.filter(tagger => !tagger.is_admin) : [];
    const taggerStats = regularTaggers.map(tagger => {
        const tweetsOfTagger = tags ? tags.filter(tag => tag.first_tagger_id === tagger.tagger_id || tag.second_tagger_id === tagger.tagger_id) : [];
        const tweetsTagged = tags ? tags.filter(tag => (tag.label_first_tagger && tag.first_tagger_id === tagger.tagger_id) || (tag.label_second_tagger && tag.second_tagger_id === tagger.tagger_id)) : [];
        const positiveTags = tags ? tags.filter(tag => ((tag.label_first_tagger && tag.first_tagger_id === tagger.tagger_id && tag.label_first_tagger === "POSITIVE") || (tag.label_second_tagger && tag.second_tagger_id === tagger.tagger_id && tag.label_second_tagger === "POSITIVE"))) : [];
        const negativeTags = tags ? tags.filter(tag => ((tag.label_first_tagger && tag.first_tagger_id === tagger.tagger_id && tag.label_first_tagger === "NEGATIVE") || (tag.label_second_tagger && tag.second_tagger_id === tagger.tagger_id && tag.label_second_tagger === "NEGATIVE"))) : [];
        const unsureTags = tags ? tags.filter(tag => ((tag.label_first_tagger && tag.first_tagger_id === tagger.tagger_id && tag.label_first_tagger === "UNSURE") || (tag.label_second_tagger && tag.second_tagger_id === tagger.tagger_id && tag.label_second_tagger === "UNSURE"))) : [];

        const mistakes = tags ? tags.filter(tag => {
            if (!tag.expert_tag) return false;

            const isFirst = tag.first_tagger_id === tagger.tagger_id;
            const isSecond = tag.second_tagger_id === tagger.tagger_id;

            if (isFirst && tag.label_first_tagger) {
                if (tag.label_first_tagger !== tag.expert_tag) return true;
                if (tag.label_first_tagger === 'POSITIVE') {
                    return !keywordsMatch(tag.keywords_tagger_1, tag.keywords_expert);
                }
            }

            if (isSecond && tag.label_second_tagger) {
                if (tag.label_second_tagger !== tag.expert_tag) return true;
                if (tag.label_second_tagger === 'POSITIVE') {
                    return !keywordsMatch(tag.keywords_tagger_2, tag.keywords_expert);
                }
            }

            return false;
        }) : [];
        const tagCount = tweetsOfTagger.length;
        const taggedCount = tweetsTagged.length;
        const mistakeCount = mistakes.length;
        return {
            taggerName: tagger.tagger_name,
            totalTweets: tagCount,
            taggedTweets: taggedCount,
            positiveTags: positiveTags.length,
            negativeTags: negativeTags.length,
            unsureTags: unsureTags.length,
            mistakes: mistakeCount,
        };
    });
    const categories = taggerStats.map(stat => stat.taggerName);
    const total = taggerStats.map(stat => stat.totalTweets);
    const tagged = taggerStats.map(stat => stat.taggedTweets);
    const remaining = taggerStats.map(stat => stat.totalTweets - stat.taggedTweets);
    const completionPercentages = taggerStats.map(stat => stat.totalTweets === 0 ? 0 : (stat.taggedTweets / stat.totalTweets) * 100);






    return (
        <><div className="Analytics">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="mb-0">Admin Oversight</h2>
                    <p className="text-muted mb-0">Resolve tagging conflicts and make final decisions</p>
                </div>
                <div className="d-flex gap-3 align-items-center">
                    <Button type="button" variant="outline-primary" size="sm" onClick={() => navigate("/admin/")} >back</Button>

                </div>
            </div>
            <TweetsAnalytics tags={tags || []} />
            <TaggerPerformance categories={categories} tagged={tagged} total={total} />
            <CompletionRate categories={categories} completionPercentages={completionPercentages} />
            <TaggersTags categories={categories} taggerStats={taggerStats} />
            <TaggersMistakes categories={categories} taggerStats={taggerStats} /></div>
        </>
    );
};


export default Analytics
