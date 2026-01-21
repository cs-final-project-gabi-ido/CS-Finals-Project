import SummaryCard from './SummaryCard.jsx';
const TweetsAnalytics = ({ tags }) => {

    const totalTweets = tags.map(tag => tag.tweet_id);
    const taggedTweets = tags.filter(tag => tag.label_first_tagger && tag.label_second_tagger).map(tag => tag.tweet_id);
    const positiveTags = tags.filter(tag => (tag.label_first_tagger === "POSITIVE" && tag.label_second_tagger === "POSITIVE")).map(tag => tag.tweet_id);
    const negativeTags = tags.filter(tag => (tag.label_first_tagger === "NEGATIVE" && tag.label_second_tagger === "NEGATIVE")).map(tag => tag.tweet_id);
    const unsureTags = tags.filter(tag => (tag.label_first_tagger === "UNSURE" || tag.label_second_tagger === "UNSURE")).map(tag => tag.tweet_id);
    const expertTaggedTweets = tags.filter(tag => tag.expert_tag).map(tag => tag.tweet_id);
    const contradictoryTags = tags.filter(tag => {
        const firstTag = tag.label_first_tagger;
        const secondTag = tag.label_second_tagger;
        return firstTag && secondTag && firstTag !== secondTag;
    }).map(tag => tag.tweet_id);

    const summaryItems = [
        { label: "כמות ציוצים כוללת", value: totalTweets.length, variant: "primary", percentage: `${((totalTweets.length > 0) ? (totalTweets.length / totalTweets.length * 100).toFixed(2) : 0)}%` },
        { label: "כמות ציוצים שתויגו ע\"י שני מתייגים", value: taggedTweets.length, variant: "success", percentage: `${((totalTweets.length > 0) ? (taggedTweets.length / totalTweets.length * 100).toFixed(2) : 0)}%` },
        { label: "כמות ציוצים שתויגו חיובי על ידי שני מתייגים", value: positiveTags.length, variant: "warning", percentage: `${((taggedTweets.length > 0) ? (positiveTags.length / taggedTweets.length * 100).toFixed(2) : 0)}%` },
        { label: "כמות ציוצים שתויגו שלילי על ידי שני מתייגים", value: negativeTags.length, variant: "danger", percentage: `${((taggedTweets.length > 0) ? (negativeTags.length / taggedTweets.length * 100).toFixed(2) : 0)}%` },
        { label: "כמות ציוצים שתויגו כלא בטוח על ידי מתייג אחד או שניים", value: unsureTags.length, variant: "secondary", percentage: `${((taggedTweets.length > 0) ? (unsureTags.length / taggedTweets.length * 100).toFixed(2) : 0)}%` },
        { label: "כמות ציוצים עם תיוג מומחה", value: expertTaggedTweets.length, variant: "info", percentage: `${((totalTweets.length > 0) ? (expertTaggedTweets.length / totalTweets.length * 100).toFixed(2) : 0)}%`, },
        { label: "כמות ציוצים עם תיוג סותר", value: contradictoryTags.length, variant: "dark", percentage: `${((taggedTweets.length > 0) ? (contradictoryTags.length / taggedTweets.length * 100).toFixed(2) : 0)}%` },
    ];
    return (
        <div className="d-flex justify-content-center align-items-center ">
            <div style={{ maxWidth: 700 }}>
                <SummaryCard
                    title="סטטיסטיקות על הציוצים"
                    items={summaryItems}

                />
            </div>
        </div >

    )
}

export default TweetsAnalytics
